const STORAGE_KEY = "exam-ops-data-v1";
const READING_MS = 5 * 60 * 1000;
const REMINDER_FIVE_MS = 5 * 60 * 1000;
const REMINDER_THIRTY_MS = 30 * 60 * 1000;

const COLOR_PALETTE = [
  { bg: "#DCCAAB", ink: "#0E1F4A", accent: "#B89253" },
  { bg: "#D0B88C", ink: "#0E1F4A", accent: "#0E1F4A" },
  { bg: "#C5A56E", ink: "#0E1F4A", accent: "#0E1F4A" },
  { bg: "#E2E6E5", ink: "#0E1F4A", accent: "#B89253" },
  { bg: "#9599AC", ink: "#0E1F4A", accent: "#B89253" },
  { bg: "#B89253", ink: "#0E1F4A", accent: "#0E1F4A" },
  { bg: "#0E1F4A", ink: "#FFFFFF", accent: "#B89253" },
  { bg: "#000134", ink: "#FFFFFF", accent: "#B89253" }
];

const ui = {
  viewButtons: document.querySelectorAll("[data-view]"),
  adminView: document.getElementById("adminView"),
  calendarViewOnly: document.getElementById("calendarViewOnly"),
  displayView: document.getElementById("displayView"),
  adminTabs: document.querySelectorAll("[data-admin-tab]"),
  adminTabPanels: {
    calendar: document.getElementById("calendarTab"),
    rooms: document.getElementById("roomsTab"),
    library: document.getElementById("libraryTab")
  },
  currentTime: document.getElementById("currentTime"),
  sessionList: document.getElementById("sessionList"),
  archivedSessions: document.getElementById("archivedSessions"),
  selectedDate: document.getElementById("selectedDate"),
  calendarView: document.getElementById("calendarView"),
  calendarViewButtons: document.querySelectorAll("[data-viewmode]"),
  openSessionModal: document.getElementById("openSessionModal"),
  sessionModal: document.getElementById("sessionModal"),
  sessionForm: document.getElementById("sessionForm"),
  sessionName: document.getElementById("sessionName"),
  sessionStart: document.getElementById("sessionStart"),
  sessionEnd: document.getElementById("sessionEnd"),
  openExamModal: document.getElementById("openExamModal"),
  examModal: document.getElementById("examModal"),
  examForm: document.getElementById("examForm"),
  examModalTitle: document.getElementById("examModalTitle"),
  examContext: document.getElementById("examContext"),
  examId: document.getElementById("examId"),
  examSession: document.getElementById("examSession"),
  examDate: document.getElementById("examDate"),
  examSlot: document.getElementById("examSlot"),
  templateSearch: document.getElementById("templateSearch"),
  templateList: document.getElementById("templateList"),
  examName: document.getElementById("examName"),
  examYear: document.getElementById("examYear"),
  levelField: document.getElementById("levelField"),
  examLevel: document.getElementById("examLevel"),
  examRoom: document.getElementById("examRoom"),
  roomOptions: document.getElementById("roomOptions"),
  examStart: document.getElementById("examStart"),
  examEnd: document.getElementById("examEnd"),
  examReading: document.getElementById("examReading"),
  readingField: document.getElementById("readingField"),
  saveTemplate: document.getElementById("saveTemplate"),
  librarySearch: document.getElementById("librarySearch"),
  clearLibrary: document.getElementById("clearLibrary"),
  libraryList: document.getElementById("libraryList"),
  roomList: document.getElementById("roomList"),
  quickRooms: document.getElementById("quickRooms"),
  newRoomName: document.getElementById("newRoomName"),
  addRoom: document.getElementById("addRoom"),
  viewerSessionSelect: document.getElementById("viewerSessionSelect"),
  viewerDate: document.getElementById("viewerDate"),
  viewerCalendar: document.getElementById("viewerCalendar"),
  viewerViewButtons: document.querySelectorAll("[data-viewmode-viewer]"),
  displayTitle: document.getElementById("displayTitle"),
  displayDate: document.getElementById("displayDate"),
  displayRoomSelect: document.getElementById("displayRoomSelect"),
  displayRoomStrip: document.getElementById("displayRoomStrip"),
  displayGrid: document.getElementById("displayGrid"),
  displaySessionButtons: document.querySelectorAll("[data-display-session]"),
  startAll: document.getElementById("startAll"),
  exportData: document.getElementById("exportData"),
  importData: document.getElementById("importData")
};

const ROOM_SUGGESTIONS = [
  "Year 7",
  "Year 8",
  "Year 9",
  "Year 10",
  "Year 11",
  "Year 12",
  "Year 13",
  "Main Hall"
];

const state = loadState();
let templateLabelMap = {};
let activeModal = null;

function defaultState() {
  const today = formatDate(new Date());
  return {
    sessions: [],
    rooms: [],
    exams: [],
    library: [],
    archive: {
      sessions: [],
      exams: []
    },
    colorCounter: 0,
    ui: {
      view: "admin",
      adminTab: "calendar",
      calendarView: "session",
      selectedSessionId: null,
      selectedDate: today,
      viewerSessionId: null,
      viewerDate: today,
      viewerView: "session",
      displayDate: today,
      displayRoomId: null,
      displaySessionSlot: "1"
    }
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return normalizeState(parsed);
  } catch (error) {
    console.warn("Failed to load state", error);
    return defaultState();
  }
}

function normalizeState(data) {
  const base = defaultState();
  const merged = {
    ...base,
    ...data,
    ui: {
      ...base.ui,
      ...(data.ui || {})
    },
    archive: {
      ...base.archive,
      ...(data.archive || {})
    }
  };

  merged.sessions = Array.isArray(merged.sessions) ? merged.sessions : [];
  merged.rooms = Array.isArray(merged.rooms) ? merged.rooms : [];
  merged.exams = Array.isArray(merged.exams) ? merged.exams : [];
  merged.library = Array.isArray(merged.library) ? merged.library : [];
  merged.archive.sessions = Array.isArray(merged.archive.sessions) ? merged.archive.sessions : [];
  merged.archive.exams = Array.isArray(merged.archive.exams) ? merged.archive.exams : [];

  return merged;
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function addDays(date, delta) {
  const next = new Date(date);
  next.setDate(next.getDate() + delta);
  return next;
}

function getWeekStart(date) {
  const day = date.getDay();
  const diff = (day === 0 ? -6 : 1) - day;
  return addDays(date, diff);
}

function isWeekendDate(input) {
  const date = input instanceof Date ? input : parseDate(input);
  const day = date.getDay();
  return day === 0 || day === 6;
}

function adjustToWeekday(dateString, direction = 1) {
  let date = parseDate(dateString);
  while (isWeekendDate(date)) {
    date = addDays(date, direction);
  }
  return formatDate(date);
}

function getFirstWeekdayInRange(startDate, endDate) {
  let current = parseDate(startDate);
  const end = parseDate(endDate);
  while (current <= end) {
    if (!isWeekendDate(current)) {
      return formatDate(current);
    }
    current = addDays(current, 1);
  }
  return startDate;
}

function clampDateToSession(session, dateString) {
  if (dateString < session.startDate) return session.startDate;
  if (dateString > session.endDate) return session.endDate;
  return dateString;
}

function normalizeDateForSession(session, dateString) {
  const clamped = clampDateToSession(session, dateString);
  let adjusted = adjustToWeekday(clamped, 1);
  if (!isDateWithinRange(adjusted, session.startDate, session.endDate)) {
    adjusted = adjustToWeekday(clamped, -1);
  }
  if (!isDateWithinRange(adjusted, session.startDate, session.endDate)) {
    adjusted = getFirstWeekdayInRange(session.startDate, session.endDate);
  }
  return adjusted;
}

function getDatesInRange(startDate, endDate, options = {}) {
  const dates = [];
  let current = parseDate(startDate);
  const end = parseDate(endDate);
  const excludeWeekends = options.excludeWeekends || false;

  while (current <= end) {
    const dateString = formatDate(current);
    if (!excludeWeekends || !isWeekendDate(current)) {
      dates.push(dateString);
    }
    current = addDays(current, 1);
  }
  return dates;
}

function getWeekdaysForWeek(dateString) {
  const date = parseDate(dateString);
  const start = getWeekStart(date);
  return Array.from({ length: 5 }, (_, index) => formatDate(addDays(start, index)));
}

function formatDateLabel(dateString) {
  const date = parseDate(dateString);
  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short"
  });
}

function formatClock(date) {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
}

function getAdjacentWeekday(dateString, session, direction) {
  let date = addDays(parseDate(dateString), direction);
  while (isWeekendDate(date)) {
    date = addDays(date, direction);
  }
  const candidate = formatDate(date);
  if (!session) return candidate;
  if (!isDateWithinRange(candidate, session.startDate, session.endDate)) {
    return null;
  }
  return candidate;
}

function timeToMinutes(timeStr) {
  if (!timeStr) return 0;
  const [hours, minutes] = timeStr.split(":").map(Number);
  return (hours * 60) + minutes;
}

function durationBetween(startMinutes, endMinutes) {
  let diff = endMinutes - startMinutes;
  if (diff <= 0) diff += 1440;
  return diff;
}

function formatDuration(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function getExamDurationMs(exam) {
  const startMinutes = timeToMinutes(exam.startTime);
  const endMinutes = timeToMinutes(exam.endTime);
  return durationBetween(startMinutes, endMinutes) * 60 * 1000;
}

function ensureRoom(name) {
  const trimmed = name.trim();
  if (!trimmed) return null;
  let room = state.rooms.find((item) => item.name.toLowerCase() === trimmed.toLowerCase());
  if (!room) {
    room = { id: createId("room"), name: trimmed };
    state.rooms.push(room);
  }
  return room;
}

function assignColor() {
  const color = COLOR_PALETTE[state.colorCounter % COLOR_PALETTE.length];
  state.colorCounter += 1;
  return color;
}

function createExam(data) {
  const isSenior = data.year === "12" || data.year === "13";
  const readingEnabled = isSenior && data.readingEnabled;
  const room = ensureRoom(data.room);

  return {
    id: createId("exam"),
    sessionId: data.sessionId,
    date: data.date,
    sessionSlot: data.sessionSlot,
    name: data.name.trim(),
    year: data.year,
    level: isSenior ? data.level : "",
    startTime: data.startTime,
    endTime: data.endTime,
    readingEnabled,
    readingCompleted: !readingEnabled,
    state: "scheduled",
    timeRemainingMs: null,
    lastTick: null,
    pausedPhase: null,
    roomId: room ? room.id : null,
    colorIndex: state.colorCounter,
    color: assignColor()
  };
}

function createTemplateFromExam(exam) {
  return {
    id: createId("template"),
    name: exam.name,
    year: exam.year,
    level: exam.level,
    readingEnabled: exam.readingEnabled,
    createdAt: Date.now()
  };
}

function createSession(data) {
  return {
    id: createId("session"),
    name: data.name.trim(),
    startDate: data.startDate,
    endDate: data.endDate
  };
}

function updateClock() {
  ui.currentTime.textContent = formatClock(new Date());
}

function setActiveView(view) {
  state.ui.view = view;
  ui.viewButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.view === view);
  });
  ui.adminView.classList.toggle("active", view === "admin");
  ui.calendarViewOnly.classList.toggle("active", view === "calendar");
  ui.displayView.classList.toggle("active", view === "display");
  saveState();
  if (view === "admin") {
    renderAdminCalendarView();
  }
  if (view === "calendar") {
    renderViewerCalendarView();
  }
  renderDisplayView();
}

function setAdminTab(tab) {
  state.ui.adminTab = tab;
  ui.adminTabs.forEach((button) => {
    button.classList.toggle("active", button.dataset.adminTab === tab);
  });
  Object.entries(ui.adminTabPanels).forEach(([key, panel]) => {
    panel.classList.toggle("active", key === tab);
  });
  saveState();
}

function setCalendarView(view) {
  state.ui.calendarView = view;
  ui.calendarViewButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.viewmode === view);
  });
  saveState();
  renderAdminCalendarView();
}

function setViewerView(view) {
  state.ui.viewerView = view;
  ui.viewerViewButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.viewmodeViewer === view);
  });
  saveState();
  renderViewerCalendarView();
}

function setSelectedDate(dateString) {
  const session = getSelectedSession();
  if (session) {
    state.ui.selectedDate = normalizeDateForSession(session, dateString);
  } else {
    state.ui.selectedDate = dateString;
  }
  ui.selectedDate.value = state.ui.selectedDate;
  saveState();
  renderAdminCalendarView();
}

function setViewerDate(dateString) {
  const session = getViewerSession();
  if (session) {
    state.ui.viewerDate = normalizeDateForSession(session, dateString);
  } else {
    state.ui.viewerDate = dateString;
  }
  ui.viewerDate.value = state.ui.viewerDate;
  saveState();
  renderViewerCalendarView();
}

function setViewerSession(sessionId) {
  state.ui.viewerSessionId = sessionId;
  const session = getViewerSession();
  if (session) {
    state.ui.viewerDate = normalizeDateForSession(session, state.ui.viewerDate);
  }
  saveState();
  renderViewerCalendarView();
}

function setDisplayDate(dateString) {
  state.ui.displayDate = dateString;
  ui.displayDate.value = dateString;
  saveState();
  renderDisplayView();
}

function setDisplayRoom(roomId) {
  state.ui.displayRoomId = roomId;
  saveState();
  renderDisplayView();
}

function setDisplaySessionSlot(slot) {
  state.ui.displaySessionSlot = slot;
  ui.displaySessionButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.displaySession === slot);
  });
  saveState();
  renderDisplayView();
}

function openModal(modal) {
  modal.classList.add("active");
  modal.setAttribute("aria-hidden", "false");
  activeModal = modal;
}

function closeModal(modal) {
  modal.classList.remove("active");
  modal.setAttribute("aria-hidden", "true");
  if (activeModal === modal) {
    activeModal = null;
  }
}

function toggleSeniorFields() {
  const year = ui.examYear.value;
  const isSenior = year === "12" || year === "13";
  ui.levelField.classList.toggle("hidden", !isSenior);
  ui.readingField.classList.toggle("hidden", !isSenior);
  ui.examLevel.required = isSenior;
  if (!isSenior) {
    ui.examLevel.value = "";
    ui.examReading.checked = false;
  }
}

function getSelectedSession() {
  return state.sessions.find((session) => session.id === state.ui.selectedSessionId) || null;
}

function getViewerSession() {
  return state.sessions.find((session) => session.id === state.ui.viewerSessionId) || null;
}

function ensureSessionSelection() {
  if (state.sessions.length === 0) {
    state.ui.selectedSessionId = null;
    return;
  }
  if (!state.sessions.some((session) => session.id === state.ui.selectedSessionId)) {
    state.ui.selectedSessionId = state.sessions[0].id;
  }
  const session = getSelectedSession();
  if (session) {
    state.ui.selectedDate = normalizeDateForSession(session, state.ui.selectedDate);
  }
}

function ensureViewerSessionSelection() {
  if (state.sessions.length === 0) {
    state.ui.viewerSessionId = null;
    return;
  }
  if (!state.sessions.some((session) => session.id === state.ui.viewerSessionId)) {
    state.ui.viewerSessionId = state.sessions[0].id;
  }
  const session = getViewerSession();
  if (session) {
    state.ui.viewerDate = normalizeDateForSession(session, state.ui.viewerDate);
  }
}

function renderSessions() {
  ui.sessionList.innerHTML = "";
  if (state.sessions.length === 0) {
    ui.sessionList.innerHTML = "<p>No sessions yet. Add one to start scheduling.</p>";
    return;
  }

  state.sessions.forEach((session) => {
    const card = document.createElement("div");
    card.className = "session-card";
    card.dataset.id = session.id;
    card.classList.toggle("active", session.id === state.ui.selectedSessionId);
    card.innerHTML = `
      <h3>${session.name}</h3>
      <span>${session.startDate} to ${session.endDate}</span>
      <div class="exam-row-actions">
        <button data-action="archive-session" data-id="${session.id}">Archive</button>
      </div>
    `;
    card.addEventListener("click", (event) => {
      const archiveButton = event.target.closest("button[data-action='archive-session']");
      if (archiveButton) {
        event.stopPropagation();
        archiveSession(session.id);
        return;
      }
      state.ui.selectedSessionId = session.id;
      state.ui.selectedDate = normalizeDateForSession(session, state.ui.selectedDate);
      saveState();
      renderAll();
    });
    ui.sessionList.appendChild(card);
  });
}

function renderArchivedSessions() {
  ui.archivedSessions.innerHTML = "";
  if (state.archive.sessions.length === 0) {
    ui.archivedSessions.innerHTML = "<span>No archived sessions.</span>";
    return;
  }
  state.archive.sessions.forEach((session) => {
    const item = document.createElement("div");
    item.className = "session-card";
    item.innerHTML = `
      <h3>${session.name}</h3>
      <span>${session.startDate} to ${session.endDate}</span>
    `;
    ui.archivedSessions.appendChild(item);
  });
}

function isDateWithinRange(dateString, startDate, endDate) {
  return dateString >= startDate && dateString <= endDate;
}

function renderAdminCalendarView() {
  const session = getSelectedSession();
  ui.calendarView.innerHTML = "";
  ui.openExamModal.disabled = !session;
  ui.selectedDate.disabled = !session;

  if (!session) {
    ui.calendarView.innerHTML = "<p>Create an exam session to begin planning.</p>";
    return;
  }

  ui.selectedDate.min = session.startDate;
  ui.selectedDate.max = session.endDate;
  ui.selectedDate.value = state.ui.selectedDate;

  renderCalendarContent({
    session,
    date: state.ui.selectedDate,
    view: state.ui.calendarView,
    readOnly: false,
    target: ui.calendarView
  });
}

function renderViewerCalendarView() {
  ui.viewerCalendar.innerHTML = "";
  ui.viewerSessionSelect.innerHTML = "";

  if (state.sessions.length === 0) {
    ui.viewerSessionSelect.innerHTML = "<option value=\"\">No sessions</option>";
    ui.viewerCalendar.innerHTML = "<p>No exam sessions have been created yet.</p>";
    return;
  }

  state.sessions.forEach((session) => {
    const option = document.createElement("option");
    option.value = session.id;
    option.textContent = session.name;
    ui.viewerSessionSelect.appendChild(option);
  });

  if (!state.ui.viewerSessionId) {
    state.ui.viewerSessionId = state.sessions[0].id;
  }

  ui.viewerSessionSelect.value = state.ui.viewerSessionId;

  const session = getViewerSession();
  if (!session) {
    ui.viewerCalendar.innerHTML = "<p>Select a session to view the calendar.</p>";
    return;
  }

  state.ui.viewerDate = normalizeDateForSession(session, state.ui.viewerDate);
  ui.viewerDate.min = session.startDate;
  ui.viewerDate.max = session.endDate;
  ui.viewerDate.value = state.ui.viewerDate;

  renderCalendarContent({
    session,
    date: state.ui.viewerDate,
    view: state.ui.viewerView,
    readOnly: true,
    target: ui.viewerCalendar
  });
}

function renderCalendarContent({ session, date, view, readOnly, target }) {
  if (view === "session") {
    renderSessionOverview(session, target, { readOnly });
  } else if (view === "week") {
    renderWeekView(session, date, target, { readOnly });
  } else {
    renderDayView(session, date, target, { readOnly });
  }
}

function renderSessionOverview(session, target, options = {}) {
  const days = getDatesInRange(session.startDate, session.endDate, { excludeWeekends: true });
  const container = document.createElement("div");
  container.className = "session-overview";

  if (days.length === 0) {
    target.innerHTML = "<p>No weekdays in this session range.</p>";
    return;
  }

  days.forEach((dateString) => {
    const dayExams = state.exams.filter((exam) => exam.sessionId === session.id && exam.date === dateString);
    const counts = { "1": 0, "2": 0, "3": 0 };
    dayExams.forEach((exam) => {
      counts[exam.sessionSlot] += 1;
    });

    const card = document.createElement("div");
    card.className = "day-card";
    card.dataset.date = dateString;
    card.innerHTML = `
      <h4>${formatDateLabel(dateString)}</h4>
      <div class="session-counts">
        ${renderSessionCountRow(dateString, "1", counts["1"], !options.readOnly)}
        ${renderSessionCountRow(dateString, "2", counts["2"], !options.readOnly)}
        ${renderSessionCountRow(dateString, "3", counts["3"], !options.readOnly)}
      </div>
      <button class="ghost-btn" data-action="select-day" data-date="${dateString}">Open day</button>
    `;
    container.appendChild(card);
  });

  target.appendChild(container);
}

function renderSessionCountRow(dateString, slot, count, canEdit) {
  return `
    <div class="session-chip">
      <span>Session ${slot}</span>
      <span>${count} exams</span>
      ${canEdit ? `<button data-action="add-exam" data-date="${dateString}" data-slot="${slot}">+</button>` : ""}
    </div>
  `;
}

function renderWeekView(session, date, target, options = {}) {
  const days = getWeekdaysForWeek(date).filter((dateString) => (
    isDateWithinRange(dateString, session.startDate, session.endDate)
  ));

  if (days.length === 0) {
    target.innerHTML = "<p>No weekdays in this week for the selected session.</p>";
    return;
  }

  const container = document.createElement("div");
  container.className = "week-grid";

  days.forEach((dateString) => {
    const dayExams = state.exams.filter((exam) => exam.sessionId === session.id && exam.date === dateString);
    const counts = { "1": 0, "2": 0, "3": 0 };
    dayExams.forEach((exam) => {
      counts[exam.sessionSlot] += 1;
    });

    const day = document.createElement("div");
    day.className = "week-day";
    day.innerHTML = `
      <h4>${formatDateLabel(dateString)}</h4>
      <div class="session-chip">Session 1 <strong>${counts["1"]}</strong></div>
      <div class="session-chip">Session 2 <strong>${counts["2"]}</strong></div>
      <div class="session-chip">Session 3 <strong>${counts["3"]}</strong></div>
      <button class="ghost-btn" data-action="select-day" data-date="${dateString}">Open day</button>
    `;
    container.appendChild(day);
  });

  target.appendChild(container);
}

function renderDayView(session, date, target, options = {}) {
  const container = document.createElement("div");
  container.className = "day-grid";

  ["1", "2", "3"].forEach((slot) => {
    const column = document.createElement("div");
    column.className = "session-column";
    const exams = state.exams
      .filter((exam) => exam.sessionId === session.id && exam.date === date && exam.sessionSlot === slot)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));

    column.innerHTML = `
      <div class="session-column-header">
        <h4>Session ${slot}</h4>
        ${options.readOnly ? "" : `
          <div class="exam-row-actions">
            <button data-action="add-exam" data-date="${date}" data-slot="${slot}">Add exam</button>
            <button data-action="archive-slot" data-date="${date}" data-slot="${slot}">Archive</button>
          </div>
        `}
      </div>
    `;

    if (exams.length === 0) {
      const empty = document.createElement("div");
      empty.className = "exam-row";
      empty.textContent = "No exams yet.";
      column.appendChild(empty);
    } else {
      exams.forEach((exam) => {
        const room = state.rooms.find((item) => item.id === exam.roomId);
        const row = document.createElement("div");
        row.className = "exam-row";
        row.innerHTML = `
          <strong>${exam.name}</strong>
          <span>Year ${exam.year}${exam.level ? ` ${exam.level}` : ""} | ${room ? room.name : "Room"}</span>
          <span>${exam.startTime} - ${exam.endTime}</span>
          ${options.readOnly ? "" : `
            <div class="exam-row-actions">
              <button data-action="edit-exam" data-id="${exam.id}">Edit</button>
              <button data-action="remove-exam" data-id="${exam.id}">Remove</button>
            </div>
          `}
        `;
        column.appendChild(row);
      });
    }
    container.appendChild(column);
  });

  target.appendChild(container);
}

function renderRooms() {
  ui.roomList.innerHTML = "";
  ui.quickRooms.innerHTML = "";

  ROOM_SUGGESTIONS.forEach((name) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = name;
    button.addEventListener("click", () => {
      ui.newRoomName.value = name;
      handleAddRoom();
    });
    ui.quickRooms.appendChild(button);
  });

  if (state.rooms.length === 0) {
    ui.roomList.innerHTML = "<p>No rooms created yet.</p>";
    return;
  }

  state.rooms.forEach((room) => {
    const examCount = state.exams.filter((exam) => exam.roomId === room.id).length;
    const card = document.createElement("div");
    card.className = "room-card";
    card.innerHTML = `
      <div>
        <h4>${room.name}</h4>
        <span>${examCount} exams assigned</span>
      </div>
      <button data-action="remove-room" data-id="${room.id}">Remove</button>
    `;
    card.querySelector("button").addEventListener("click", () => removeRoom(room.id));
    ui.roomList.appendChild(card);
  });
}

function renderLibrary() {
  const query = ui.librarySearch.value.trim().toLowerCase();
  ui.libraryList.innerHTML = "";

  const filtered = state.library.filter((template) => {
    if (!query) return true;
    return template.name.toLowerCase().includes(query) || template.year.includes(query);
  });

  if (filtered.length === 0) {
    ui.libraryList.innerHTML = "<p>No templates stored yet.</p>";
    return;
  }

  filtered.forEach((template) => {
    const card = document.createElement("div");
    card.className = "library-card";
    card.innerHTML = `
      <div>
        <h4>${template.name}</h4>
        <span>Year ${template.year}${template.level ? ` ${template.level}` : ""}</span>
      </div>
      <button data-action="remove-template" data-id="${template.id}">Remove</button>
    `;
    card.querySelector("button").addEventListener("click", () => removeTemplate(template.id));
    ui.libraryList.appendChild(card);
  });
}

function renderTemplateDatalist() {
  ui.templateList.innerHTML = "";
  templateLabelMap = {};
  state.library.forEach((template) => {
    const label = `${template.name} | Year ${template.year}${template.level ? ` ${template.level}` : ""}`;
    const option = document.createElement("option");
    option.value = label;
    ui.templateList.appendChild(option);
    templateLabelMap[label] = template.id;
  });
}

function renderRoomOptions() {
  ui.roomOptions.innerHTML = "";
  const allRooms = [...ROOM_SUGGESTIONS];
  state.rooms.forEach((room) => {
    if (!allRooms.includes(room.name)) {
      allRooms.push(room.name);
    }
  });
  allRooms.forEach((name) => {
    const option = document.createElement("option");
    option.value = name;
    ui.roomOptions.appendChild(option);
  });
}

function renderDisplayView() {
  renderDisplayRooms();
  renderDisplayGrid();
}

function renderDisplayRooms() {
  ui.displayRoomSelect.innerHTML = "";
  ui.displayRoomStrip.innerHTML = "";

  if (state.rooms.length === 0) {
    ui.displayRoomSelect.innerHTML = "<option value=\"\">No rooms</option>";
    ui.displayRoomStrip.innerHTML = "<span>No rooms yet.</span>";
    if (ui.displayTitle) {
      ui.displayTitle.textContent = "Room display";
    }
    return;
  }

  if (state.ui.displayRoomId && !state.rooms.some((room) => room.id === state.ui.displayRoomId)) {
    state.ui.displayRoomId = null;
  }

  state.rooms.forEach((room) => {
    const option = document.createElement("option");
    option.value = room.id;
    option.textContent = room.name;
    ui.displayRoomSelect.appendChild(option);

    const pill = document.createElement("button");
    pill.type = "button";
    pill.className = "room-pill";
    pill.textContent = room.name;
    pill.classList.toggle("active", room.id === state.ui.displayRoomId);
    pill.addEventListener("click", () => {
      ui.displayRoomSelect.value = room.id;
      setDisplayRoom(room.id);
    });
    ui.displayRoomStrip.appendChild(pill);
  });

  if (!state.ui.displayRoomId && state.rooms.length > 0) {
    state.ui.displayRoomId = state.rooms[0].id;
  }

  ui.displayRoomSelect.value = state.ui.displayRoomId || "";

  const selectedRoom = state.rooms.find((room) => room.id === state.ui.displayRoomId);
  if (ui.displayTitle) {
    ui.displayTitle.textContent = selectedRoom ? `Room display · ${selectedRoom.name}` : "Room display";
  }
}

function renderDisplayGrid() {
  ui.displayGrid.innerHTML = "";
  const exams = getDisplayExams();

  if (exams.length === 0) {
    ui.displayGrid.innerHTML = "<p>No exams for this room and session.</p>";
    return;
  }

  exams.forEach((exam) => {
    const card = renderExamCard(exam, true);
    ui.displayGrid.appendChild(card);
  });
}

function getDisplayExams() {
  const sessionSlot = state.ui.displaySessionSlot;
  return state.exams.filter((exam) => (
    exam.date === state.ui.displayDate &&
    exam.sessionSlot === sessionSlot &&
    exam.roomId === state.ui.displayRoomId
  ));
}

function renderExamCard(exam, includeControls) {
  const card = document.createElement("article");
  card.className = "exam-card";
  card.dataset.id = exam.id;
  const color = exam.color || COLOR_PALETTE[exam.colorIndex % COLOR_PALETTE.length];
  card.style.setProperty("--card-bg", color.bg);
  card.style.setProperty("--card-ink", color.ink);
  card.style.setProperty("--card-accent", color.accent);

  const display = getExamDisplay(exam);
  const reminders = buildReminders(exam);
  const isSenior = exam.year === "12" || exam.year === "13";

  card.innerHTML = `
    <div>
      <div class="exam-header">
        <div class="exam-title">${exam.name}</div>
        <div class="exam-meta">
          <span class="pill">Year ${exam.year}</span>
          ${isSenior && exam.level ? `<span class="pill">${exam.level}</span>` : ""}
          ${exam.readingEnabled ? `<span class="pill">Reading</span>` : ""}
        </div>
      </div>
      <div class="exam-timer" data-role="timer">${display.timerText}</div>
      <div class="exam-status" data-role="status">${display.statusText}</div>
      <div class="reminders" data-role="reminders">
        ${reminders.map((reminder) => `<span class="reminder ${reminder.urgent ? "urgent" : ""}">${reminder.text}</span>`).join("")}
      </div>
      <div class="exam-times">Start ${exam.startTime} | End ${exam.endTime}</div>
    </div>
    ${includeControls ? `
      <div class="card-actions">
        <button data-action="start">${getStartButtonLabel(exam)}</button>
        <button data-action="pause">Pause</button>
        <button class="danger" data-action="end">End</button>
      </div>
    ` : ""}
  `;

  if (includeControls) {
    const startButton = card.querySelector('[data-action="start"]');
    const pauseButton = card.querySelector('[data-action="pause"]');

    startButton.disabled = exam.state === "running" || exam.state === "reading";
    pauseButton.disabled = exam.state !== "running" && exam.state !== "reading";

    startButton.addEventListener("click", () => {
      handleStart(exam);
      saveState();
      updateExamCard(exam);
    });
    pauseButton.addEventListener("click", () => {
      handlePause(exam);
      saveState();
      updateExamCard(exam);
    });
    card.querySelector('[data-action="end"]').addEventListener("click", () => {
      handleEnd(exam);
      saveState();
      updateExamCard(exam);
    });
  }

  return card;
}

function updateExamCard(exam) {
  const card = ui.displayGrid.querySelector(`[data-id="${exam.id}"]`);
  if (!card) return;

  const display = getExamDisplay(exam);
  const reminders = buildReminders(exam);
  const timerEl = card.querySelector('[data-role="timer"]');
  const statusEl = card.querySelector('[data-role="status"]');
  const remindersEl = card.querySelector('[data-role="reminders"]');
  const startButton = card.querySelector('[data-action="start"]');
  const pauseButton = card.querySelector('[data-action="pause"]');

  if (timerEl) timerEl.textContent = display.timerText;
  if (statusEl) statusEl.textContent = display.statusText;
  if (remindersEl) {
    remindersEl.innerHTML = reminders
      .map((reminder) => `<span class="reminder ${reminder.urgent ? "urgent" : ""}">${reminder.text}</span>`)
      .join("");
  }

  if (startButton) {
    startButton.textContent = getStartButtonLabel(exam);
    startButton.disabled = exam.state === "running" || exam.state === "reading";
  }
  if (pauseButton) {
    pauseButton.disabled = exam.state !== "running" && exam.state !== "reading";
  }
}

function getExamDisplay(exam) {
  const durationMs = getExamDurationMs(exam);
  const today = formatDate(new Date());
  const isToday = exam.date === today;
  const nowMinutes = timeToMinutes(formatClock(new Date()).slice(0, 5));
  const startMinutes = timeToMinutes(exam.startTime);
  const endMinutes = timeToMinutes(exam.endTime);
  let timerText = formatDuration(durationMs);
  let statusText = "Ready to start";

  if (exam.state === "scheduled") {
    if (isToday) {
      if (nowMinutes < startMinutes) {
        timerText = formatDuration((startMinutes - nowMinutes) * 60 * 1000);
        statusText = "Starts in";
      } else if (nowMinutes >= endMinutes) {
        statusText = "Schedule passed";
      } else {
        statusText = "Ready to start";
      }
    } else {
      statusText = "Scheduled";
    }
  } else if (exam.state === "reading") {
    timerText = formatDuration(exam.timeRemainingMs || READING_MS);
    statusText = "Reading time";
  } else if (exam.state === "ready") {
    timerText = formatDuration(durationMs);
    statusText = "Reading complete";
  } else if (exam.state === "running") {
    timerText = formatDuration(exam.timeRemainingMs || durationMs);
    statusText = "In progress";
  } else if (exam.state === "paused") {
    timerText = formatDuration(exam.timeRemainingMs || durationMs);
    statusText = exam.pausedPhase === "reading" ? "Reading paused" : "Paused";
  } else if (exam.state === "ended") {
    timerText = "00:00:00";
    statusText = "Ended";
  }

  return { timerText, statusText };
}

function buildReminders(exam) {
  const reminders = [];
  if (exam.state === "running") {
    if ((exam.year === "12" || exam.year === "13") && exam.timeRemainingMs <= REMINDER_THIRTY_MS) {
      reminders.push({ text: "30 min remaining", urgent: false });
    }
    if (exam.timeRemainingMs <= REMINDER_FIVE_MS) {
      reminders.push({ text: "5 min remaining", urgent: true });
    }
  }
  return reminders;
}

function getStartButtonLabel(exam) {
  if (exam.state === "paused") return "Resume";
  if (exam.state === "reading") return "Reading";
  if (exam.state === "running") return "Running";
  if (exam.state === "ready") return "Start exam";
  if (exam.state === "ended") return "Restart";
  if (exam.readingEnabled && !exam.readingCompleted) return "Start reading";
  return "Start";
}

function startReading(exam) {
  exam.state = "reading";
  exam.timeRemainingMs = READING_MS;
  exam.lastTick = Date.now();
}

function startRunning(exam) {
  exam.state = "running";
  exam.timeRemainingMs = getExamDurationMs(exam);
  exam.lastTick = Date.now();
}

function resumeExam(exam) {
  exam.state = exam.pausedPhase || "running";
  exam.pausedPhase = null;
  exam.lastTick = Date.now();
}

function resetExam(exam) {
  exam.state = "scheduled";
  exam.timeRemainingMs = null;
  exam.lastTick = null;
  exam.pausedPhase = null;
  exam.readingCompleted = !exam.readingEnabled;
}

function handleStart(exam) {
  if (exam.state === "running" || exam.state === "reading") {
    return;
  }
  if (exam.state === "paused") {
    resumeExam(exam);
    return;
  }
  if (exam.state === "ended") {
    resetExam(exam);
  }
  if (exam.readingEnabled && !exam.readingCompleted) {
    startReading(exam);
    return;
  }
  startRunning(exam);
}

function handlePause(exam) {
  if (exam.state !== "running" && exam.state !== "reading") {
    return;
  }
  exam.pausedPhase = exam.state;
  exam.state = "paused";
  exam.lastTick = null;
}

function handleEnd(exam) {
  exam.state = "ended";
  exam.timeRemainingMs = 0;
  exam.lastTick = null;
  exam.pausedPhase = null;
  exam.readingCompleted = true;
}

function tick() {
  const now = Date.now();
  let changed = false;

  state.exams.forEach((exam) => {
    if (exam.state === "running" || exam.state === "reading") {
      if (!exam.lastTick) {
        exam.lastTick = now;
      }
      const elapsed = now - exam.lastTick;
      exam.lastTick = now;
      exam.timeRemainingMs = Math.max(0, (exam.timeRemainingMs || 0) - elapsed);

      if (exam.timeRemainingMs === 0) {
        if (exam.state === "reading") {
          exam.state = "ready";
          exam.readingCompleted = true;
        } else {
          exam.state = "ended";
        }
        exam.lastTick = null;
      }
      changed = true;
    }
  });

  if (changed) {
    saveState();
    updateDisplayCards();
  }

  updateClock();
}

function updateDisplayCards() {
  const exams = getDisplayExams();
  exams.forEach((exam) => updateExamCard(exam));
}

function handleAddRoom() {
  const name = ui.newRoomName.value.trim();
  if (!name) return;
  ensureRoom(name);
  ui.newRoomName.value = "";
  saveState();
  renderRooms();
  renderRoomOptions();
  renderDisplayView();
}

function removeRoom(roomId) {
  const assigned = state.exams.some((exam) => exam.roomId === roomId);
  if (assigned) {
    alert("This room has exams assigned. Remove or reassign exams first.");
    return;
  }
  state.rooms = state.rooms.filter((room) => room.id !== roomId);
  if (state.ui.displayRoomId === roomId) {
    state.ui.displayRoomId = state.rooms[0]?.id || null;
  }
  saveState();
  renderRooms();
  renderRoomOptions();
  renderDisplayView();
}

function removeTemplate(templateId) {
  state.library = state.library.filter((template) => template.id !== templateId);
  saveState();
  renderLibrary();
  renderTemplateDatalist();
}

function archiveSession(sessionId) {
  const session = state.sessions.find((item) => item.id === sessionId);
  if (!session) return;
  if (!confirm(`Archive ${session.name} and all its exams?`)) return;

  state.archive.sessions.push({ ...session, archivedAt: Date.now() });
  state.archive.exams.push(...state.exams.filter((exam) => exam.sessionId === sessionId));
  state.sessions = state.sessions.filter((item) => item.id !== sessionId);
  state.exams = state.exams.filter((exam) => exam.sessionId !== sessionId);

  if (state.ui.selectedSessionId === sessionId) {
    state.ui.selectedSessionId = state.sessions[0]?.id || null;
  }
  if (state.ui.viewerSessionId === sessionId) {
    state.ui.viewerSessionId = state.sessions[0]?.id || null;
  }

  saveState();
  renderAll();
}

function archiveSlot(dateString, slot) {
  const sessionId = state.ui.selectedSessionId;
  const slotExams = state.exams.filter((exam) => (
    exam.sessionId === sessionId && exam.date === dateString && exam.sessionSlot === slot
  ));
  if (slotExams.length === 0) return;
  if (!confirm(`Archive Session ${slot} for ${dateString}?`)) return;
  state.archive.exams.push(...slotExams.map((exam) => ({ ...exam, archivedAt: Date.now() })));
  state.exams = state.exams.filter((exam) => (
    !(exam.sessionId === sessionId && exam.date === dateString && exam.sessionSlot === slot)
  ));
  saveState();
  renderAdminCalendarView();
}

function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `exam-ops-${formatDate(new Date())}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function importData(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      const normalized = normalizeState(parsed);
      Object.assign(state, normalized);
      saveState();
      renderAll();
    } catch (error) {
      alert("Import failed. Please check the JSON file.");
    }
  };
  reader.readAsText(file);
}

function openExamModalWithContext({ sessionId, date, slot, exam }) {
  const session = state.sessions.find((item) => item.id === sessionId);
  if (!session) return;

  const normalizedDate = normalizeDateForSession(session, date);

  ui.examModalTitle.textContent = exam ? "Edit exam" : "Add exam";
  ui.examContext.textContent = `${session.name} | ${normalizedDate}`;

  ui.examId.value = exam ? exam.id : "";
  ui.examSession.innerHTML = "";
  state.sessions.forEach((item) => {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.name;
    ui.examSession.appendChild(option);
  });
  ui.examSession.value = sessionId;
  ui.examDate.value = normalizedDate;
  ui.examDate.min = session.startDate;
  ui.examDate.max = session.endDate;
  ui.examSlot.value = slot;

  ui.templateSearch.value = "";

  ui.examName.value = exam ? exam.name : "";
  ui.examYear.value = exam ? exam.year : "";
  ui.examLevel.value = exam ? exam.level : "";
  ui.examRoom.value = exam ? (state.rooms.find((room) => room.id === exam.roomId)?.name || "") : "";
  ui.examStart.value = exam ? exam.startTime : "";
  ui.examEnd.value = exam ? exam.endTime : "";
  ui.examReading.checked = exam ? exam.readingEnabled : false;
  ui.saveTemplate.checked = false;

  toggleSeniorFields();
  openModal(ui.examModal);
}

function handleExamSubmit(event) {
  event.preventDefault();

  const sessionId = ui.examSession.value;
  const date = ui.examDate.value;
  const slot = ui.examSlot.value;
  const name = ui.examName.value.trim();
  const year = ui.examYear.value;
  const isSenior = year === "12" || year === "13";
  const level = isSenior ? ui.examLevel.value : "";
  const roomName = ui.examRoom.value.trim();

  if (!name || !sessionId || !date || !slot || !year || !roomName) {
    return;
  }

  if (isWeekendDate(date)) {
    alert("Exams cannot be scheduled on weekends.");
    return;
  }

  if (isSenior && !level) {
    ui.examLevel.focus();
    return;
  }

  const payload = {
    sessionId,
    date,
    sessionSlot: slot,
    name,
    year,
    level,
    room: roomName,
    startTime: ui.examStart.value,
    endTime: ui.examEnd.value,
    readingEnabled: isSenior && ui.examReading.checked
  };

  const examId = ui.examId.value;
  if (examId) {
    const exam = state.exams.find((item) => item.id === examId);
    if (exam) {
      const room = ensureRoom(payload.room);
      exam.sessionId = payload.sessionId;
      exam.date = payload.date;
      exam.sessionSlot = payload.sessionSlot;
      exam.name = payload.name;
      exam.year = payload.year;
      exam.level = payload.level;
      exam.roomId = room ? room.id : null;
      exam.startTime = payload.startTime;
      exam.endTime = payload.endTime;
      exam.readingEnabled = payload.readingEnabled;
      if (!exam.readingEnabled) {
        exam.readingCompleted = true;
        if (exam.state === "reading") {
          resetExam(exam);
        }
        if (exam.state === "ready") {
          exam.state = "scheduled";
        }
      } else if (exam.state === "scheduled" || exam.state === "ready") {
        exam.readingCompleted = false;
        exam.state = "scheduled";
      }
    }
  } else {
    state.exams.push(createExam(payload));
  }

  if (ui.saveTemplate.checked) {
    state.library.push(createTemplateFromExam(payload));
  }

  saveState();
  renderAll();
  closeModal(ui.examModal);
}

function applyTemplate(label) {
  const templateId = templateLabelMap[label];
  if (!templateId) return;
  const template = state.library.find((item) => item.id === templateId);
  if (!template) return;
  ui.examName.value = template.name;
  ui.examYear.value = template.year;
  ui.examLevel.value = template.level || "";
  ui.examReading.checked = template.readingEnabled;
  toggleSeniorFields();
}

function openSessionModal() {
  ui.sessionForm.reset();
  openModal(ui.sessionModal);
}

function handleSessionSubmit(event) {
  event.preventDefault();
  const name = ui.sessionName.value.trim();
  const startDate = ui.sessionStart.value;
  const endDate = ui.sessionEnd.value;
  if (!name || !startDate || !endDate) return;
  if (endDate < startDate) {
    alert("End date must be after start date.");
    return;
  }
  const session = createSession({ name, startDate, endDate });
  state.sessions.push(session);
  state.ui.selectedSessionId = session.id;
  state.ui.viewerSessionId = session.id;
  const firstWeekday = getFirstWeekdayInRange(startDate, endDate);
  state.ui.selectedDate = firstWeekday;
  state.ui.viewerDate = firstWeekday;
  saveState();
  renderAll();
  closeModal(ui.sessionModal);
}

function handleStartAll() {
  const exams = getDisplayExams();
  if (exams.length === 0) return;
  exams.forEach((exam) => {
    if (exam.state !== "running" && exam.state !== "reading") {
      handleStart(exam);
    }
  });
  saveState();
  updateDisplayCards();
}

function removeExam(examId) {
  state.exams = state.exams.filter((exam) => exam.id !== examId);
  saveState();
  renderAll();
}

function renderAll() {
  ensureSessionSelection();
  ensureViewerSessionSelection();
  renderSessions();
  renderArchivedSessions();
  renderRooms();
  renderLibrary();
  renderTemplateDatalist();
  renderRoomOptions();
  ui.selectedDate.value = state.ui.selectedDate;
  ui.viewerDate.value = state.ui.viewerDate;
  ui.displayDate.value = state.ui.displayDate;
  renderAdminCalendarView();
  renderViewerCalendarView();
  renderDisplayView();
}

function handleCalendarClick(event) {
  const addExam = event.target.closest("button[data-action='add-exam']");
  const selectDay = event.target.closest("button[data-action='select-day']");
  const editExam = event.target.closest("button[data-action='edit-exam']");
  const removeExamButton = event.target.closest("button[data-action='remove-exam']");
  const archiveSlotButton = event.target.closest("button[data-action='archive-slot']");

  if (addExam) {
    const date = addExam.dataset.date;
    const slot = addExam.dataset.slot;
    openExamModalWithContext({ sessionId: state.ui.selectedSessionId, date, slot });
  }

  if (selectDay) {
    const date = selectDay.dataset.date;
    setSelectedDate(date);
    setCalendarView("day");
  }

  if (editExam) {
    const exam = state.exams.find((item) => item.id === editExam.dataset.id);
    if (exam) {
      openExamModalWithContext({
        sessionId: exam.sessionId,
        date: exam.date,
        slot: exam.sessionSlot,
        exam
      });
    }
  }

  if (removeExamButton) {
    if (confirm("Remove this exam?")) {
      removeExam(removeExamButton.dataset.id);
    }
  }

  if (archiveSlotButton) {
    archiveSlot(archiveSlotButton.dataset.date, archiveSlotButton.dataset.slot);
  }
}

function handleViewerCalendarClick(event) {
  const selectDay = event.target.closest("button[data-action='select-day']");
  if (selectDay) {
    const date = selectDay.dataset.date;
    setViewerDate(date);
    setViewerView("day");
  }
}

function handleUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const view = params.get("view");
  if (view === "display" || view === "calendar") {
    setActiveView(view);
  }
  const roomId = params.get("room");
  if (roomId) {
    state.ui.displayRoomId = roomId;
  }
  const date = params.get("date");
  if (date) {
    state.ui.displayDate = date;
  }
  const sessionSlot = params.get("session");
  if (sessionSlot) {
    state.ui.displaySessionSlot = sessionSlot;
  }
}

function normalizeRunningTimers() {
  const now = Date.now();
  state.exams.forEach((exam) => {
    if (exam.state === "running" || exam.state === "reading") {
      if (exam.lastTick) {
        const elapsed = now - exam.lastTick;
        exam.timeRemainingMs = Math.max(0, (exam.timeRemainingMs || 0) - elapsed);
        exam.lastTick = now;
        if (exam.timeRemainingMs === 0) {
          if (exam.state === "reading") {
            exam.state = "ready";
            exam.readingCompleted = true;
          } else {
            exam.state = "ended";
          }
          exam.lastTick = null;
        }
      }
    }
  });
}

function normalizeExamData() {
  let maxColorIndex = -1;
  state.exams.forEach((exam) => {
    if (typeof exam.colorIndex !== "number") {
      exam.colorIndex = state.colorCounter;
      state.colorCounter += 1;
    }
    if (exam.colorIndex > maxColorIndex) {
      maxColorIndex = exam.colorIndex;
    }
    if (!exam.color) {
      exam.color = COLOR_PALETTE[exam.colorIndex % COLOR_PALETTE.length];
    }
    if (!exam.roomId && exam.roomName) {
      const room = ensureRoom(exam.roomName);
      exam.roomId = room ? room.id : null;
    }
  });
  if (state.colorCounter <= maxColorIndex) {
    state.colorCounter = maxColorIndex + 1;
  }
}

ui.viewButtons.forEach((button) => {
  button.addEventListener("click", () => setActiveView(button.dataset.view));
});

ui.adminTabs.forEach((button) => {
  button.addEventListener("click", () => setAdminTab(button.dataset.adminTab));
});

ui.calendarViewButtons.forEach((button) => {
  button.addEventListener("click", () => setCalendarView(button.dataset.viewmode));
});

ui.viewerViewButtons.forEach((button) => {
  button.addEventListener("click", () => setViewerView(button.dataset.viewmodeViewer));
});

ui.selectedDate.addEventListener("change", (event) => setSelectedDate(event.target.value));
ui.viewerDate.addEventListener("change", (event) => setViewerDate(event.target.value));
ui.displayDate.addEventListener("change", (event) => setDisplayDate(event.target.value));
ui.viewerSessionSelect.addEventListener("change", (event) => setViewerSession(event.target.value));

ui.openSessionModal.addEventListener("click", openSessionModal);
ui.sessionForm.addEventListener("submit", handleSessionSubmit);

ui.openExamModal.addEventListener("click", () => {
  const session = getSelectedSession();
  if (!session) return;
  openExamModalWithContext({ sessionId: session.id, date: state.ui.selectedDate, slot: "1" });
});
ui.examYear.addEventListener("change", toggleSeniorFields);
ui.examForm.addEventListener("submit", handleExamSubmit);

ui.templateSearch.addEventListener("change", (event) => applyTemplate(event.target.value));
ui.templateSearch.addEventListener("input", (event) => {
  if (templateLabelMap[event.target.value]) {
    applyTemplate(event.target.value);
  }
});

ui.librarySearch.addEventListener("input", renderLibrary);
ui.clearLibrary.addEventListener("click", () => {
  if (!confirm("Clear all stored templates?")) return;
  state.library = [];
  saveState();
  renderLibrary();
  renderTemplateDatalist();
});

ui.addRoom.addEventListener("click", handleAddRoom);

ui.displayRoomSelect.addEventListener("change", (event) => setDisplayRoom(event.target.value));

ui.displaySessionButtons.forEach((button) => {
  button.addEventListener("click", () => setDisplaySessionSlot(button.dataset.displaySession));
});

ui.startAll.addEventListener("click", handleStartAll);

ui.exportData.addEventListener("click", exportData);
ui.importData.addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (file) {
    importData(file);
  }
  event.target.value = "";
});

ui.calendarView.addEventListener("click", handleCalendarClick);
ui.viewerCalendar.addEventListener("click", handleViewerCalendarClick);

document.querySelectorAll(".modal").forEach((modal) => {
  modal.addEventListener("click", (event) => {
    if (event.target.dataset.close) {
      closeModal(modal);
    }
  });
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && activeModal) {
    closeModal(activeModal);
  }
});

document.querySelectorAll("[data-action='prev-day']").forEach((button) => {
  button.addEventListener("click", () => {
    const session = getSelectedSession();
    if (!session) return;
    const prev = getAdjacentWeekday(state.ui.selectedDate, session, -1);
    if (prev) {
      setSelectedDate(prev);
    }
  });
});

document.querySelectorAll("[data-action='next-day']").forEach((button) => {
  button.addEventListener("click", () => {
    const session = getSelectedSession();
    if (!session) return;
    const next = getAdjacentWeekday(state.ui.selectedDate, session, 1);
    if (next) {
      setSelectedDate(next);
    }
  });
});

document.querySelectorAll("[data-action='viewer-prev']").forEach((button) => {
  button.addEventListener("click", () => {
    const session = getViewerSession();
    if (!session) return;
    const prev = getAdjacentWeekday(state.ui.viewerDate, session, -1);
    if (prev) {
      setViewerDate(prev);
    }
  });
});

document.querySelectorAll("[data-action='viewer-next']").forEach((button) => {
  button.addEventListener("click", () => {
    const session = getViewerSession();
    if (!session) return;
    const next = getAdjacentWeekday(state.ui.viewerDate, session, 1);
    if (next) {
      setViewerDate(next);
    }
  });
});

handleUrlParams();
normalizeRunningTimers();
normalizeExamData();
ui.selectedDate.value = state.ui.selectedDate;
ui.viewerDate.value = state.ui.viewerDate;
ui.displayDate.value = state.ui.displayDate;
setActiveView(state.ui.view || "admin");
setAdminTab(state.ui.adminTab || "calendar");
setCalendarView(state.ui.calendarView || "session");
setViewerView(state.ui.viewerView || "session");
renderAll();
updateClock();
setInterval(tick, 1000);
