import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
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
const card = (title) => screen.getByRole("article", { name: title });
// Calls to /get-all-notes so far (the first load is one).
const listRequests = () =>
  vi
    .mocked(axiosInstance.get)
    .mock.calls.filter(([url]) => url === "/get-all-notes");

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

describe("Home: changing a note", () => {
  it("pins a note, says so and reloads the list", async () => {
    fakeApi();
    vi.mocked(axiosInstance.put).mockResolvedValue({ data: {} });
    const user = renderHome();
    await screen.findByRole("article", { name: "Note 1" });

    await user.click(
      within(card("Note 1")).getByRole("button", { name: "Pin note" }),
    );

    expect(axiosInstance.put).toHaveBeenCalledWith("/update-note-pinned/1", {
      isPinned: true,
    });
    expect(await screen.findByText("Note pinned")).toBeInTheDocument();
    expect(listRequests()).toHaveLength(2);
  });

  it("archives a note with the server's message", async () => {
    fakeApi();
    vi.mocked(axiosInstance.put).mockResolvedValue({
      data: { message: "Note archived" },
    });
    const user = renderHome();
    await screen.findByRole("article", { name: "Note 2" });

    await user.click(
      within(card("Note 2")).getByRole("button", { name: "Archive note" }),
    );

    expect(axiosInstance.put).toHaveBeenCalledWith("/update-note-archived/2", {
      isArchived: true,
    });
    expect(await screen.findByText("Note archived")).toBeInTheDocument();
  });

  it("moves a note to Trash at once, and Undo brings it back", async () => {
    fakeApi();
    vi.mocked(axiosInstance.delete).mockResolvedValue({ data: {} });
    vi.mocked(axiosInstance.put).mockResolvedValue({ data: {} });
    const user = renderHome();
    await screen.findByRole("article", { name: "Note 1" });

    await user.click(
      within(card("Note 1")).getByRole("button", { name: "Delete note" }),
    );

    // No "Are you sure?": it can be undone.
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(axiosInstance.delete).toHaveBeenCalledWith("/delete-note/1");
    expect(await screen.findByText("Note moved to Trash")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Undo" }));

    expect(axiosInstance.put).toHaveBeenCalledWith("/restore-note/1");
    expect(await screen.findByText("Note restored")).toBeInTheDocument();
  });

  it("Undo reloads the list that is on screen by then", async () => {
    fakeApi();
    vi.mocked(axiosInstance.delete).mockResolvedValue({ data: {} });
    vi.mocked(axiosInstance.put).mockResolvedValue({ data: {} });
    const user = renderHome();
    await screen.findByRole("article", { name: "Note 1" });

    await user.click(
      within(card("Note 1")).getByRole("button", { name: "Delete note" }),
    );
    await screen.findByText("Note moved to Trash");
    await user.click(screen.getByRole("button", { name: "Archive" }));
    await user.click(screen.getByRole("button", { name: "Undo" }));
    await screen.findByText("Note restored");

    expect(listRequests().at(-1)[1].params).toMatchObject({ archived: true });
  });

  it("shows the server's message when a change fails", async () => {
    fakeApi();
    vi.mocked(axiosInstance.put).mockRejectedValue({
      response: { data: { message: "Note not found" } },
    });
    const user = renderHome();
    await screen.findByRole("article", { name: "Note 1" });

    await user.click(
      within(card("Note 1")).getByRole("button", { name: "Pin note" }),
    );

    expect(await screen.findByText("Note not found")).toBeInTheDocument();
  });
});

describe("Home: ticking checklist items", () => {
  const list = () =>
    note("1", {
      type: "checklist",
      content: "",
      items: [
        { _id: "a", text: "Milk", done: false },
        { _id: "b", text: "Eggs", done: false },
      ],
    });

  it("ticks an item on the card at once and saves it, without reloading", async () => {
    fakeApi({ pages: [[list()]] });
    let reply;
    vi.mocked(axiosInstance.put).mockReturnValue(
      new Promise((resolve) => (reply = resolve)),
    );
    const user = renderHome();
    await screen.findByRole("article", { name: "Note 1" });

    await user.click(screen.getByRole("checkbox", { name: "Milk" }));

    // Ticked before the server answers, and the note didn't open.
    expect(screen.getByRole("checkbox", { name: "Milk" })).toBeChecked();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(axiosInstance.put).toHaveBeenCalledWith("/update-note-item/1/a", {
      done: true,
    });

    reply({ data: { note: { updatedOn: "2026-12-01T11:00:00.000Z" } } });
    expect(await screen.findByText("1/2 done")).toBeInTheDocument();
    expect(listRequests()).toHaveLength(1);
  });

  it("unticks the item again and says why when saving fails", async () => {
    fakeApi({ pages: [[list()]] });
    vi.mocked(axiosInstance.put).mockRejectedValue({
      response: { data: { message: "Item not found" } },
    });
    const user = renderHome();
    await screen.findByRole("article", { name: "Note 1" });

    await user.click(screen.getByRole("checkbox", { name: "Eggs" }));

    expect(await screen.findByText("Item not found")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Eggs" })).not.toBeChecked();
  });

  it("ticks items in the open note too", async () => {
    fakeApi({ pages: [[list()]] });
    vi.mocked(axiosInstance.put).mockResolvedValue({
      data: { note: { updatedOn: "2026-12-01T11:00:00.000Z" } },
    });
    const user = renderHome();
    await screen.findByRole("article", { name: "Note 1" });

    await user.click(
      within(card("Note 1")).getByRole("button", { name: "Note 1" }),
    );
    const dialog = screen.getByRole("dialog", { name: "Note 1" });
    await user.click(within(dialog).getByRole("checkbox", { name: "Eggs" }));

    expect(axiosInstance.put).toHaveBeenCalledWith("/update-note-item/1/b", {
      done: true,
    });
    expect(
      within(dialog).getByRole("checkbox", { name: "Eggs" }),
    ).toBeChecked();
  });
});

describe("Home: search, Load more and the archive", () => {
  it("searches when Enter is pressed and says when nothing matches", async () => {
    fakeApi({
      overrides: {
        "/search-notes": () =>
          Promise.resolve({ data: { notes: [], total: 0, hasMore: false } }),
      },
    });
    const user = renderHome();
    await screen.findByRole("article", { name: "Note 1" });

    await user.type(screen.getByLabelText("Search notes"), "groceries{Enter}");

    expect(axiosInstance.get).toHaveBeenCalledWith("/search-notes", {
      params: {
        sort: "newest",
        archived: false,
        page: 1,
        limit: 20,
        query: "groceries",
      },
    });
    expect(
      await screen.findByText('No notes match "groceries".'),
    ).toBeInTheDocument();
  });

  it("loads the next page below the notes already shown", async () => {
    const firstPage = Array.from({ length: 20 }, (_, i) => note(`a${i}`));
    fakeApi({ pages: [firstPage, [note("b1"), note("b2")]] });
    const user = renderHome();
    await screen.findByText("20 of 22 notes");

    await user.click(
      screen.getByRole("button", { name: "Load more (2 more)" }),
    );

    expect(await screen.findByText("22 notes")).toBeInTheDocument();
    expect(cards()).toHaveLength(22);
    expect(
      screen.queryByRole("button", { name: /Load more/ }),
    ).not.toBeInTheDocument();
  });

  it("switches to the archive, where new notes can't be added", async () => {
    fakeApi({
      overrides: {
        "/get-all-notes": (config) =>
          Promise.resolve({
            data: config.params.archived
              ? {
                  notes: [note("9", { isArchived: true })],
                  total: 1,
                  hasMore: false,
                }
              : { notes: [note("1")], total: 1, hasMore: false },
          }),
      },
    });
    const user = renderHome();
    await screen.findByRole("article", { name: "Note 1" });

    await user.click(screen.getByRole("button", { name: "Archive" }));

    expect(
      await screen.findByRole("article", { name: "Note 9" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Archive" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(
      screen.queryByRole("button", { name: "Add note" }),
    ).not.toBeInTheDocument();
  });
});

describe("Home: Trash", () => {
  const trashed = note("9", {
    title: "Old list",
    deletedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  });
  // The main list has Note 1; Trash has `inTrash`.
  const withTrash = (inTrash = [trashed]) =>
    fakeApi({
      overrides: {
        "/get-all-notes": (config) =>
          Promise.resolve({
            data: config.params.trashed
              ? { notes: inTrash, total: inTrash.length, hasMore: false }
              : { notes: [note("1")], total: 1, hasMore: false },
          }),
      },
    });
  const openTrash = async () => {
    const user = renderHome();
    await screen.findByRole("article", { name: "Note 1" });
    await user.click(screen.getByRole("button", { name: "Trash" }));
    return user;
  };

  it("lists the notes in Trash, without Add or sorting", async () => {
    withTrash();
    await openTrash();

    const card = await screen.findByRole("article", { name: "Old list" });
    expect(card).toHaveTextContent("Deleted 2 days ago");
    expect(axiosInstance.get).toHaveBeenLastCalledWith("/get-all-notes", {
      params: expect.objectContaining({ trashed: true, archived: false }),
    });
    expect(screen.queryByRole("button", { name: "Add note" })).toBeNull();
    expect(screen.queryByLabelText(/sort/i)).toBeNull();
    expect(document.title).toBe("Trash · Notes");
  });

  it("says when Trash is empty", async () => {
    withTrash([]);
    await openTrash();

    expect(await screen.findByText(/Trash is empty/)).toBeInTheDocument();
  });

  it("restores a note and reloads the list", async () => {
    withTrash();
    vi.mocked(axiosInstance.put).mockResolvedValue({ data: {} });
    const user = await openTrash();
    const card = await screen.findByRole("article", { name: "Old list" });

    await user.click(
      within(card).getByRole("button", { name: "Restore note" }),
    );

    expect(axiosInstance.put).toHaveBeenCalledWith("/restore-note/9");
    expect(await screen.findByText("Note restored")).toBeInTheDocument();
  });

  it("deletes a note forever only after it is confirmed", async () => {
    withTrash();
    vi.mocked(axiosInstance.delete).mockResolvedValue({ data: {} });
    const user = await openTrash();
    const card = await screen.findByRole("article", { name: "Old list" });

    await user.click(
      within(card).getByRole("button", { name: "Delete forever" }),
    );
    let dialog = screen.getByRole("dialog", { name: "Delete forever?" });
    expect(dialog).toHaveTextContent("This can't be undone.");
    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(axiosInstance.delete).not.toHaveBeenCalled();

    await user.click(
      within(card).getByRole("button", { name: "Delete forever" }),
    );
    dialog = screen.getByRole("dialog", { name: "Delete forever?" });
    await user.click(
      within(dialog).getByRole("button", { name: "Delete forever" }),
    );

    expect(axiosInstance.delete).toHaveBeenCalledWith("/delete-note-forever/9");
    expect(await screen.findByText("Note deleted forever")).toBeInTheDocument();
  });

  it("empties Trash after it is confirmed", async () => {
    withTrash([trashed, note("8", { deletedAt: trashed.deletedAt })]);
    vi.mocked(axiosInstance.delete).mockResolvedValue({ data: {} });
    const user = await openTrash();
    await screen.findByRole("article", { name: "Old list" });

    await user.click(screen.getByRole("button", { name: "Empty Trash" }));
    const dialog = screen.getByRole("dialog", { name: "Empty Trash?" });
    expect(dialog).toHaveTextContent(
      "All 2 notes in Trash will be deleted for good.",
    );
    await user.click(
      within(dialog).getByRole("button", { name: "Empty Trash" }),
    );

    expect(axiosInstance.delete).toHaveBeenCalledWith("/empty-trash");
    expect(await screen.findByText("Trash emptied")).toBeInTheDocument();
  });

  it("offers Empty Trash only when there is something in it", async () => {
    withTrash([]);
    await openTrash();
    await screen.findByText(/Trash is empty/);

    expect(screen.queryByRole("button", { name: "Empty Trash" })).toBeNull();
  });
});

describe("Home: Ask my notes", () => {
  const withAi = (enabled) =>
    fakeApi({
      overrides: {
        "/ai/status": () => Promise.resolve({ data: { enabled } }),
      },
    });

  it("offers Ask my notes when the server has AI", async () => {
    withAi(true);
    renderHome();

    expect(
      await screen.findByRole("button", { name: "Ask my notes" }),
    ).toBeInTheDocument();
  });

  it("hides it when AI is off, or the status can't be read", async () => {
    withAi(false);
    renderHome();
    await screen.findByRole("article", { name: "Note 1" });

    expect(screen.queryByRole("button", { name: "Ask my notes" })).toBeNull();
  });

  it("opens a note the answer used, even one not in the list", async () => {
    withAi(true);
    const archived = note("77", { title: "Old trip", isArchived: true });
    vi.mocked(axiosInstance.post).mockResolvedValue({
      data: { answer: "Your budget was 500 euros.", notes: [archived] },
    });
    const user = renderHome();
    await user.click(
      await screen.findByRole("button", { name: "Ask my notes" }),
    );

    const ask = screen.getByRole("dialog", { name: "Ask my notes" });
    await user.type(within(ask).getByLabelText("Question"), "Budget?{Enter}");
    await user.click(
      await within(ask).findByRole("button", { name: "Old trip" }),
    );

    expect(screen.queryByRole("dialog", { name: "Ask my notes" })).toBeNull();
    expect(screen.getByRole("dialog", { name: "Old trip" })).toHaveTextContent(
      "Content of note 77",
    );
  });

  it("starts with an empty question each time it opens", async () => {
    withAi(true);
    const user = renderHome();
    await user.click(
      await screen.findByRole("button", { name: "Ask my notes" }),
    );
    await user.type(screen.getByLabelText("Question"), "Half a question");
    await user.click(screen.getByRole("button", { name: "Close" }));

    await user.click(screen.getByRole("button", { name: "Ask my notes" }));

    expect(screen.getByLabelText("Question")).toHaveValue("");
  });
});
