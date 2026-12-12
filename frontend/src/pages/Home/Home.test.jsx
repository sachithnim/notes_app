import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Modal from "react-modal";
import axiosInstance from "../../utils/axiosInstance";
import Home from "./Home";

vi.mock("../../utils/axiosInstance", () => ({
  default: { get: vi.fn(), put: vi.fn(), delete: vi.fn(), post: vi.fn() },
  getErrorMessage: (err, fallback = "Something went wrong") =>
    err.response?.data?.message || fallback,
}));

beforeAll(() => Modal.setAppElement(document.createElement("div")));

const note = (id, fields = {}) => ({
  _id: id,
  title: `Note ${id}`,
  content: `Content of note ${id}`,
  tags: [],
  isPinned: false,
  isArchived: false,
  color: "default",
  createdOn: "2026-12-01T10:00:00.000Z",
  updatedOn: "2026-12-01T10:00:00.000Z",
  ...fields,
});

// A fake API: `pages` are the pages /get-all-notes returns, in order of
// the page parameter. Other routes answer with `overrides` or a default.
function fakeApi({
  pages = [[note("1"), note("2")]],
  total,
  overrides = {},
} = {}) {
  const count = total ?? pages.flat().length;
  vi.mocked(axiosInstance.get).mockImplementation((url, config = {}) => {
    if (overrides[url]) return overrides[url](config);
    if (url === "/get-user") {
      return Promise.resolve({ data: { user: { fullName: "Jane Doe" } } });
    }
    if (url === "/get-all-notes") {
      const { page = 1, limit = 20 } = config.params ?? {};
      // A refresh asks for several pages at once with a bigger limit.
      const notes = pages.slice(page - 1, page - 1 + limit / 20).flat();
      return Promise.resolve({
        data: { notes, total: count, hasMore: page * 20 < count },
      });
    }
    return Promise.reject(new Error(`unexpected GET ${url}`));
  });
}

const renderHome = () => {
  render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>,
  );
  return userEvent.setup();
};

const cards = () => screen.queryAllByRole("article");

beforeEach(() => {
  localStorage.clear();
  for (const method of ["get", "put", "delete", "post"]) {
    vi.mocked(axiosInstance[method]).mockReset();
  }
});

describe("Home: loading the list", () => {
  it("shows the user's notes and how many there are", async () => {
    fakeApi();
    renderHome();

    expect(
      await screen.findByRole("article", { name: "Note 1" }),
    ).toBeInTheDocument();
    expect(cards()).toHaveLength(2);
    expect(screen.getByText("2 notes")).toBeInTheDocument();
  });

  it("asks for the remembered sort order", async () => {
    localStorage.setItem("notes.sort", "title");
    fakeApi();
    renderHome();
    await screen.findByRole("article", { name: "Note 1" });

    expect(axiosInstance.get).toHaveBeenCalledWith("/get-all-notes", {
      params: { sort: "title", archived: false, page: 1, limit: 20 },
    });
  });

  it("invites the user to add a first note when there are none", async () => {
    fakeApi({ pages: [[]] });
    renderHome();

    expect(
      await screen.findByText(/Start creating your first note!/),
    ).toBeInTheDocument();
  });

  it("says so when the notes can't be loaded", async () => {
    fakeApi({
      overrides: {
        "/get-all-notes": () =>
          Promise.reject({ response: { data: { message: "Server error" } } }),
      },
    });
    renderHome();

    expect(await screen.findByText("Server error")).toBeInTheDocument();
    expect(cards()).toHaveLength(0);
  });
});
