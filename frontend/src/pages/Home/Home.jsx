import { useCallback, useEffect, useRef, useState } from "react";
import {
  MdAdd,
  MdAutoAwesome,
  MdDeleteOutline,
  MdOutlineArchive,
  MdOutlineNoteAdd,
  MdSearchOff,
} from "react-icons/md";
import Modal from "react-modal";
import Navbar from "../../components/Navbar/Navbar";
import NoteCard from "../../components/Cards/NoteCard";
import { NotesLoading } from "../../components/Cards/NoteCardSkeleton";
import Toast from "../../components/ToastMessage/Toast";
import EmptyCard from "../../components/EmptyCard/EmptyCard";
import ConfirmDialog from "../../components/ConfirmDialog/ConfirmDialog";
import ViewNote from "../../components/ViewNote/ViewNote";
import SortSelect from "../../components/SortSelect/SortSelect";
import ViewSwitch from "../../components/ViewSwitch/ViewSwitch";
import ShortcutsDialog from "../../components/ShortcutsDialog/ShortcutsDialog";
import AskNotesDialog from "../../components/AskNotesDialog/AskNotesDialog";
import useKeyboardShortcuts from "../../hooks/useKeyboardShortcuts";
import { loadSort, saveSort } from "../../utils/sort";
import AddEditNotes from "./AddEditNotes";
import axiosInstance, { getErrorMessage } from "../../utils/axiosInstance";
import useNow from "../../hooks/useNow";
import useDebouncedCallback from "../../hooks/useDebouncedCallback";
import { createLatestGuard } from "../../utils/latest";
import {
  appendUnique,
  formatNoteCount,
  refreshLimit,
  PAGE_SIZE,
} from "../../utils/pagination";
import LoadMoreButton from "../../components/LoadMoreButton/LoadMoreButton";

const CLOSED_MODAL = { isShown: false, type: "add", data: null };
const SEARCH_DELAY_MS = 300;

const VIEWS = {
  notes: {
    title: "My notes",
    emptyIcon: MdOutlineNoteAdd,
    empty:
      "Start creating your first note! Click the 'Add' button to jot down your thoughts, ideas and reminders.",
    noMatch: (query) => `No notes match "${query}".`,
  },
  archive: {
    title: "Archive",
    emptyIcon: MdOutlineArchive,
    empty:
      "No archived notes. Archive a note to hide it from your main list without deleting it.",
    noMatch: (query) => `No archived notes match "${query}".`,
  },
  trash: {
    title: "Trash",
    emptyIcon: MdDeleteOutline,
    empty:
      "Trash is empty. Deleted notes stay here for 30 days, then they're removed for good.",
    noMatch: (query) => `No notes in Trash match "${query}".`,
  },
};

const fetchNotes = async ({
  query,
  sort,
  view = "notes",
  page = 1,
  limit = PAGE_SIZE,
}) => {
  const params = {
    sort,
    archived: view === "archive",
    ...(view === "trash" && { trashed: true }),
    page,
    limit,
  };
  const { data } = query
    ? await axiosInstance.get("/search-notes", { params: { ...params, query } })
    : await axiosInstance.get("/get-all-notes", { params });
  return { notes: data.notes, total: data.total, hasMore: data.hasMore };
};

const Home = () => {
  const [openAddEditModal, setOpenAddEditModal] = useState(CLOSED_MODAL);
  const [showToast, setShowToast] = useState({
    isShown: false,
    message: "",
    type: "add",
  });
  const [userInfo, setUserInfo] = useState(null);
  const [allNotes, setAllNotes] = useState([]);
  const [listInfo, setListInfo] = useState({
    total: 0,
    hasMore: false,
    pagesLoaded: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  // searchInput: text in the search box. searchQuery: the search currently shown.
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [sort, setSort] = useState(loadSort);
  const [view, setView] = useState("notes");
  const isTrashView = view === "trash";
  // Only the newest list request may update the screen (see utils/latest.js).
  const [startRequest] = useState(createLatestGuard);
  const [pendingConfirm, setPendingConfirm] = useState(null);
  // The id, not a copy, so the view always shows the latest version.
  const [viewNoteId, setViewNoteId] = useState(null);
  // A note opened from the AI may not be in the list on screen (other page, archived).
  const [openedNote, setOpenedNote] = useState(null);
  const viewedNote =
    allNotes.find((note) => note._id === viewNoteId) ??
    (openedNote?._id === viewNoteId ? openedNote : null);
  const [aiEnabled, setAiEnabled] = useState(false);
  const [isAskOpen, setIsAskOpen] = useState(false);
  // Keeps "Edited 5 minutes ago" correct.
  const now = useNow();
  const searchInputRef = useRef(null);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const showToastMessage = useCallback((message, type = "add", action) => {
    setShowToast({ isShown: true, message, type, action });
  }, []);

  const handleCloseToast = useCallback(() => {
    setShowToast((prev) => ({ ...prev, isShown: false }));
  }, []);

  // Pass options explicitly right after changing that state: state updates later.
  const loadNotes = async ({
    query = "",
    sortBy = sort,
    listView = view,
    limit = PAGE_SIZE,
  } = {}) => {
    const isLatest = startRequest();
    try {
      const { notes, total, hasMore } = await fetchNotes({
        query,
        sort: sortBy,
        view: listView,
        limit,
      });
      if (!isLatest()) return; // a newer request has started since
      setSearchQuery(query);
      setAllNotes(notes);
      setListInfo({ total, hasMore, pagesLoaded: limit / PAGE_SIZE });
    } catch (err) {
      if (!isLatest()) return;
      showToastMessage(
        getErrorMessage(err, query ? "Search failed" : "Could not load notes"),
        "delete",
      );
    }
  };

  const liveSearch = useDebouncedCallback(
    (text) => loadNotes({ query: text.trim() }),
    SEARCH_DELAY_MS,
  );

  const handleSearchInputChange = (value) => {
    setSearchInput(value);
    liveSearch.run(value);
  };

  const onSearchNote = (query) => {
    liveSearch.cancel();
    loadNotes({ query });
  };

  const handleTagClick = (tag) => {
    liveSearch.cancel();
    setSearchInput(tag);
    loadNotes({ query: tag });
  };

  const handleClearSearch = () => {
    liveSearch.cancel();
    setSearchInput("");
    loadNotes();
  };

  // Reloads as many pages as are loaded, so the list doesn't shrink back to page 1.
  const refreshNotes = (options) =>
    loadNotes({
      query: searchQuery,
      limit: refreshLimit(allNotes.length),
      ...options,
    });

  // A ref, so a later Undo reloads whatever list is on screen by then.
  const refreshRef = useRef(refreshNotes);
  useEffect(() => {
    refreshRef.current = refreshNotes;
  });

  // Shares the latest-request guard, so a late page from another list is dropped.
  const loadMore = async () => {
    const isLatest = startRequest();
    setIsLoadingMore(true);
    try {
      const { notes, total, hasMore } = await fetchNotes({
        query: searchQuery,
        sort,
        view,
        page: listInfo.pagesLoaded + 1,
      });
      if (!isLatest()) return;
      setAllNotes((current) => appendUnique(current, notes));
      setListInfo((info) => ({
        total,
        hasMore,
        pagesLoaded: info.pagesLoaded + 1,
      }));
    } catch (err) {
      if (!isLatest()) return;
      showToastMessage(
        getErrorMessage(err, "Could not load more notes"),
        "delete",
      );
    } finally {
      setIsLoadingMore(false);
    }
  };

  const handleSortChange = (value) => {
    setSort(value);
    saveSort(value);
    refreshNotes({ sortBy: value, limit: PAGE_SIZE });
  };

  const handleViewChange = (value) => {
    liveSearch.cancel();
    setView(value);
    setSearchInput("");
    setViewNoteId(null);
    loadNotes({ listView: value });
  };

  const updateIsArchived = async (note) => {
    try {
      const { data } = await axiosInstance.put(
        `/update-note-archived/${note._id}`,
        { isArchived: !note.isArchived },
      );
      showToastMessage(data.message);
      refreshNotes();
    } catch (err) {
      showToastMessage(getErrorMessage(err), "delete");
    }
  };

  const openNewNote = () => {
    if (view === "notes") {
      setOpenAddEditModal({ isShown: true, type: "add", data: null });
    }
  };

  // Off while any dialog is open.
  const isDialogOpen =
    openAddEditModal.isShown ||
    viewedNote !== null ||
    pendingConfirm !== null ||
    isAskOpen ||
    showShortcuts;
  useKeyboardShortcuts(
    {
      "/": () => searchInputRef.current?.focus(),
      n: openNewNote,
      N: openNewNote,
      "?": () => setShowShortcuts(true),
    },
    !isDialogOpen,
  );

  const openNote = (note) => {
    setOpenedNote(note);
    setViewNoteId(note._id);
  };

  const handleEdit = (note) => {
    setOpenAddEditModal({ isShown: true, type: "edit", data: note });
  };

  const handleNoteSaved = (message) => {
    setOpenAddEditModal(CLOSED_MODAL);
    showToastMessage(message);
    refreshNotes();
  };

  const restoreNote = async (note) => {
    try {
      await axiosInstance.put(`/restore-note/${note._id}`);
      showToastMessage("Note restored");
      refreshRef.current();
    } catch (err) {
      showToastMessage(getErrorMessage(err), "delete");
    }
  };

  // No "Are you sure?": it can be undone from the toast, or restored from Trash.
  const moveToTrash = async (note) => {
    try {
      await axiosInstance.delete(`/delete-note/${note._id}`);
      showToastMessage("Note moved to Trash", "delete", {
        label: "Undo",
        onClick: () => restoreNote(note),
      });
      refreshNotes();
    } catch (err) {
      showToastMessage(getErrorMessage(err), "delete");
    }
  };

  const deleteNoteForever = async (note) => {
    try {
      await axiosInstance.delete(`/delete-note-forever/${note._id}`);
      showToastMessage("Note deleted forever", "delete");
      refreshNotes();
    } catch (err) {
      showToastMessage(getErrorMessage(err), "delete");
    }
  };

  const confirmDeleteForever = (note) =>
    setPendingConfirm({
      title: "Delete forever?",
      message: `"${note.title}" will be deleted for good. This can't be undone.`,
      confirmLabel: "Delete forever",
      onConfirm: () => deleteNoteForever(note),
    });

  const emptyTrash = async () => {
    try {
      await axiosInstance.delete("/empty-trash");
      showToastMessage("Trash emptied", "delete");
      refreshNotes();
    } catch (err) {
      showToastMessage(getErrorMessage(err), "delete");
    }
  };

  const confirmEmptyTrash = () =>
    setPendingConfirm({
      title: "Empty Trash?",
      message: `All ${listInfo.total === 1 ? "1 note" : `${listInfo.total} notes`} in Trash will be deleted for good. This can't be undone.`,
      confirmLabel: "Empty Trash",
      onConfirm: emptyTrash,
    });

  const updateIsPinned = async (note) => {
    try {
      await axiosInstance.put(`/update-note-pinned/${note._id}`, {
        isPinned: !note.isPinned,
      });
      showToastMessage(note.isPinned ? "Note unpinned" : "Note pinned");
      refreshNotes();
    } catch (err) {
      showToastMessage(getErrorMessage(err), "delete");
    }
  };

  const setItemDone = (noteId, itemId, done, fields = {}) =>
    setAllNotes((notes) =>
      notes.map((n) =>
        n._id !== noteId
          ? n
          : {
              ...n,
              ...fields,
              items: n.items.map((i) =>
                i._id === itemId ? { ...i, done } : i,
              ),
            },
      ),
    );

  // Only the edit time comes from the reply, so a slow reply can't undo a later tick.
  // No toast or reload: the cards shouldn't jump while the user works through a list.
  const toggleItem = async (note, item) => {
    const done = !item.done;
    setItemDone(note._id, item._id, done);
    try {
      const { data } = await axiosInstance.put(
        `/update-note-item/${note._id}/${item._id}`,
        { done },
      );
      setItemDone(note._id, item._id, done, { updatedOn: data.note.updatedOn });
    } catch (err) {
      setItemDone(note._id, item._id, item.done);
      showToastMessage(getErrorMessage(err), "delete");
    }
  };

  // `ignore` drops replies that arrive after cleanup (unmount, or React's dev double run).
  useEffect(() => {
    let ignore = false;

    axiosInstance
      .get("/get-user")
      .then(({ data }) => {
        if (!ignore) setUserInfo(data.user);
      })
      .catch(() => {
        // A 401 is handled by the Axios interceptor (logs the user out).
      });

    // loadSort(), not `sort`, so this runs once on mount.
    fetchNotes({ sort: loadSort() })
      .then(({ notes, total, hasMore }) => {
        if (ignore) return;
        setAllNotes(notes);
        setListInfo({ total, hasMore, pagesLoaded: 1 });
      })
      .catch((err) => {
        if (!ignore) {
          showToastMessage(
            getErrorMessage(err, "Could not load notes"),
            "delete",
          );
        }
      })
      .finally(() => {
        if (!ignore) setIsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [showToastMessage]);

  useEffect(() => {
    let ignore = false;
    axiosInstance
      .get("/ai/status")
      .then(({ data }) => {
        if (!ignore) setAiEnabled(data.enabled === true);
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <>
      <title>
        {searchQuery
          ? `"${searchQuery}" · Notes`
          : `${VIEWS[view].title} · Notes`}
      </title>
      <Navbar
        userInfo={userInfo}
        searchInput={searchInput}
        onSearchInputChange={handleSearchInputChange}
        onSearchNote={onSearchNote}
        handleClearSearch={handleClearSearch}
        searchInputRef={searchInputRef}
        onShowShortcuts={() => setShowShortcuts(true)}
      />

      <main className="container mx-auto px-4 pb-28">
        {isLoading ? (
          <NotesLoading />
        ) : (
          <>
            {/* Always visible (even when the list is empty), so you can switch back. */}
            <div className="flex flex-wrap items-center justify-between gap-3 mt-6">
              <div className="flex items-center gap-3">
                <ViewSwitch value={view} onChange={handleViewChange} />
                <p
                  className="text-xs text-slate-500 dark:text-slate-400"
                  aria-live="polite"
                >
                  {formatNoteCount(allNotes.length, listInfo.total)}
                  {searchQuery && ` matching "${searchQuery}"`}
                </p>
              </div>
              <div className="flex items-center gap-3">
                {aiEnabled && (
                  <button
                    type="button"
                    onClick={() => setIsAskOpen(true)}
                    className="touch-target flex items-center gap-1 text-xs px-3 py-1.5 rounded-sm border text-primary hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <MdAutoAwesome aria-hidden="true" />
                    Ask my notes
                  </button>
                )}
                {/* Trash is always newest-deleted first, so it has no sort. */}
                {isTrashView ? (
                  listInfo.total > 0 && (
                    <button
                      type="button"
                      onClick={confirmEmptyTrash}
                      className="touch-target text-xs px-3 py-1.5 rounded-sm border text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                    >
                      Empty Trash
                    </button>
                  )
                ) : (
                  <SortSelect value={sort} onChange={handleSortChange} />
                )}
              </div>
            </div>

            {allNotes.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-3">
                  {allNotes.map((note) => (
                    <NoteCard
                      key={note._id}
                      title={note.title}
                      date={note.createdOn}
                      updatedDate={note.updatedOn}
                      now={now}
                      content={note.content}
                      type={note.type}
                      items={note.items}
                      tags={note.tags}
                      isPinned={note.isPinned}
                      isArchived={note.isArchived}
                      deletedAt={note.deletedAt}
                      color={note.color}
                      onEdit={() => handleEdit(note)}
                      onDelete={() => moveToTrash(note)}
                      onPinNote={() => updateIsPinned(note)}
                      onArchive={() => updateIsArchived(note)}
                      onTagClick={handleTagClick}
                      onOpen={() => setViewNoteId(note._id)}
                      onToggleItem={(item) => toggleItem(note, item)}
                      onRestore={() => restoreNote(note)}
                      onDeleteForever={() => confirmDeleteForever(note)}
                    />
                  ))}
                </div>
                {listInfo.hasMore && (
                  <LoadMoreButton
                    remaining={listInfo.total - allNotes.length}
                    isLoading={isLoadingMore}
                    onClick={loadMore}
                  />
                )}
              </>
            ) : (
              <EmptyCard
                icon={searchQuery ? MdSearchOff : VIEWS[view].emptyIcon}
                message={
                  searchQuery
                    ? VIEWS[view].noMatch(searchQuery)
                    : VIEWS[view].empty
                }
              />
            )}
          </>
        )}
      </main>

      {/* New notes go to the main list, so adding is offered there only. */}
      {view === "notes" && (
        <button
          className="w-16 h-16 flex items-center justify-center rounded-2xl bg-primary hover:bg-blue-600 fixed right-10 bottom-10 shadow-lg"
          onClick={openNewNote}
          aria-label="Add note"
          title="New note (N)"
        >
          <MdAdd className="text-[32px] text-white" />
        </button>
      )}

      <Modal
        isOpen={openAddEditModal.isShown}
        onRequestClose={() => setOpenAddEditModal(CLOSED_MODAL)}
        overlayClassName="modal-overlay"
        contentLabel={
          openAddEditModal.type === "edit" ? "Edit note" : "Add note"
        }
        className="w-[92%] md:w-[60%] lg:w-[40%] max-h-[85vh] bg-white dark:bg-slate-900 rounded-md mx-auto mt-14 p-5 overflow-y-auto outline-hidden"
      >
        <AddEditNotes
          key={openAddEditModal.data?._id || "new"}
          type={openAddEditModal.type}
          noteData={openAddEditModal.data}
          onClose={() => setOpenAddEditModal(CLOSED_MODAL)}
          onSaved={handleNoteSaved}
        />
      </Modal>

      <ViewNote
        note={viewedNote}
        now={now}
        aiEnabled={aiEnabled}
        onOpenNote={openNote}
        onClose={() => setViewNoteId(null)}
        onPin={() => updateIsPinned(viewedNote)}
        onArchive={() => updateIsArchived(viewedNote)}
        onToggleItem={(item) => toggleItem(viewedNote, item)}
        onRestore={() => {
          setViewNoteId(null);
          restoreNote(viewedNote);
        }}
        onDeleteForever={() => {
          setViewNoteId(null);
          confirmDeleteForever(viewedNote);
        }}
        onEdit={() => {
          setViewNoteId(null);
          handleEdit(viewedNote);
        }}
        onDelete={() => {
          setViewNoteId(null);
          moveToTrash(viewedNote);
        }}
        onTagClick={(tag) => {
          setViewNoteId(null);
          handleTagClick(tag);
        }}
      />

      {/* Mounted only while open, so each time starts with an empty question. */}
      {isAskOpen && (
        <AskNotesDialog
          isOpen
          onClose={() => setIsAskOpen(false)}
          onOpenNote={(note) => {
            setIsAskOpen(false);
            openNote(note);
          }}
        />
      )}

      <ShortcutsDialog
        isOpen={showShortcuts}
        onClose={() => setShowShortcuts(false)}
      />

      <ConfirmDialog
        isOpen={pendingConfirm !== null}
        title={pendingConfirm?.title}
        message={pendingConfirm?.message}
        confirmLabel={pendingConfirm?.confirmLabel}
        onCancel={() => setPendingConfirm(null)}
        onConfirm={() => {
          pendingConfirm.onConfirm();
          setPendingConfirm(null);
        }}
      />

      <Toast
        isShown={showToast.isShown}
        message={showToast.message}
        type={showToast.type}
        action={showToast.action}
        onClose={handleCloseToast}
      />
    </>
  );
};

export default Home;
