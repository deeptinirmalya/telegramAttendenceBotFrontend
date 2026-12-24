document.addEventListener("DOMContentLoaded", () => {
  const sidebar = document.getElementById("sidebar");
  const sidebarToggle = document.getElementById("sidebar-toggle");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const sidebarBackdrop = document.getElementById("sidebar-backdrop");
  const navItems = document.querySelectorAll(".nav-item");
  const tabPanels = document.querySelectorAll(".tab-panel");
  const pageTitle = document.getElementById("page-title");

  const requestTypeSelect = document.getElementById("request-type");
  const requestStatusSelect = document.getElementById("request-status");
  const fetchBtn = document.getElementById("fetch-btn");
  const dashboardStatus = document.getElementById("dashboard-status");
  const requestsContainer = document.getElementById("requests-container");

  const detailModal = document.getElementById("detail-modal");
  const modalBody = document.getElementById("modal-body");
  const modalClose = document.getElementById("modal-close");
  const btnCompleted = document.getElementById("btn-completed");
  const btnRejected = document.getElementById("btn-rejected");

  const answerModal = document.getElementById("answer-modal");
  const answerModalTitle = document.getElementById("answer-modal-title");
  const answerModalBody = document.getElementById("answer-modal-body");
  const answerModalClose = document.getElementById("answer-modal-close");
  const answerCancelBtn = document.getElementById("answer-cancel-btn");
  const answerForm = document.getElementById("answer-form");
  const answerSubmitBtn = document.getElementById("answer-submit-btn");
  const answerStatus = document.getElementById("answer-status");

  let selectedRequest = null;
  let activeAnswerAction = null; // "COMPLETED" | "REJECTED"
  let dynamicRowCount = 0;

  function showStatus(message, isError = false) {
    dashboardStatus.textContent = message;
    dashboardStatus.classList.remove("is-error", "is-success");
    dashboardStatus.classList.add("visible", isError ? "is-error" : "is-success");
  }

  function clearStatus() {
    dashboardStatus.textContent = "";
    dashboardStatus.classList.remove("visible", "is-error", "is-success");
  }

  /**
   * Converts a UTC ISO date string to IST (Asia/Kolkata, UTC+5:30).
   */
  function formatUtcToIst(utcString) {
    if (!utcString) return "-";
    const normalized =
      utcString.endsWith("Z") || /[+-]\d{2}:\d{2}$/.test(utcString)
        ? utcString
        : `${utcString}Z`;
    const date = new Date(normalized);
    if (Number.isNaN(date.getTime())) return utcString;

    return date.toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  }

  // Sidebar collapse (desktop) & drawer (mobile)
  sidebarToggle.addEventListener("click", () => {
    if (window.innerWidth <= 768) {
      sidebar.classList.remove("mobile-open");
      sidebarBackdrop.classList.remove("visible");
    } else {
      sidebar.classList.toggle("collapsed");
    }
  });

  mobileMenuBtn.addEventListener("click", () => {
    sidebar.classList.add("mobile-open");
    sidebarBackdrop.classList.add("visible");
  });

  sidebarBackdrop.addEventListener("click", () => {
    sidebar.classList.remove("mobile-open");
    sidebarBackdrop.classList.remove("visible");
  });

  // Tab switching (extensible for future tabs)
  navItems.forEach((item) => {
    item.addEventListener("click", () => {
      const targetTab = item.getAttribute("data-tab");
      navItems.forEach((nav) => nav.classList.remove("active"));
      item.classList.add("active");

      tabPanels.forEach((panel) => {
        panel.classList.toggle("active", panel.id === `tab-${targetTab}`);
      });

      const label = item.querySelector(".nav-label")?.textContent || "Dashboard";
      pageTitle.textContent = label;

      if (window.innerWidth <= 768) {
        sidebar.classList.remove("mobile-open");
        sidebarBackdrop.classList.remove("visible");
      }
    });
  });

  function openModal(record) {
    selectedRequest = record;
    const fields = [
      ["Request ID", record.request_id],
      ["Chat / User ID", record.chat_or_user_id],
      ["Request Type", record.request_type],
      ["Status", record.status],
      ["Requested Roll", record.requested_roll],
      ["Result", record.result ?? "-"],
      ["Created At (IST)", formatUtcToIst(record.created_at)],
      ["Updated At (IST)", formatUtcToIst(record.updated_at)],
    ];

    modalBody.innerHTML = fields
      .map(([key, val]) => {
        const displayVal = String(val ?? "-");
        if (key === "Requested Roll" && val !== null && val !== undefined && String(val).trim() !== "" && displayVal !== "-") {
          return `
        <div class="detail-row">
          <span class="detail-key">${key}</span>
          <span class="detail-val detail-val-with-copy">
            <span>${displayVal}</span>
            <button type="button" class="copy-btn" data-copy="${displayVal.replace(/"/g, "&quot;")}" title="Copy roll number" aria-label="Copy roll number">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
            </button>
          </span>
        </div>`;
        }
        return `
        <div class="detail-row">
          <span class="detail-key">${key}</span>
          <span class="detail-val">${displayVal}</span>
        </div>`;
      })
      .join("");

    const copyBtn = modalBody.querySelector(".copy-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const text = copyBtn.getAttribute("data-copy") || "";
        try {
          await navigator.clipboard.writeText(text);
          copyBtn.classList.add("copied");
          copyBtn.title = "Copied!";
          setTimeout(() => {
            copyBtn.classList.remove("copied");
            copyBtn.title = "Copy roll number";
          }, 1500);
        } catch {
          // Ignore clipboard errors
        }
      });
    }

    detailModal.hidden = false;
  }

  function closeModal() {
    detailModal.hidden = true;
    selectedRequest = null;
  }

  modalClose.addEventListener("click", closeModal);
  detailModal.addEventListener("click", (e) => {
    if (e.target === detailModal) closeModal();
  });

  function showAnswerStatus(message, isError = false) {
    answerStatus.textContent = message;
    answerStatus.classList.remove("is-error", "is-success");
    answerStatus.classList.add("visible", isError ? "is-error" : "is-success");
  }

  function clearAnswerStatus() {
    answerStatus.textContent = "";
    answerStatus.classList.remove("visible", "is-error", "is-success");
  }

  function closeAnswerModal() {
    answerModal.hidden = true;
    answerModalBody.innerHTML = "";
    clearAnswerStatus();
    activeAnswerAction = null;
    dynamicRowCount = 0;
  }

  function attachDynamicInputEnterHandler(input) {
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        document.getElementById("add-dynamic-row")?.click();
      }
    });
  }

  function addSemesterRow(container) {
    dynamicRowCount += 1;
    const semNo = dynamicRowCount;
    const card = document.createElement("div");
    card.className = "dynamic-row-card";
    card.innerHTML = `
      <div class="dynamic-row-title">Semester ${semNo}</div>
      <input
        type="text"
        class="form-input semester-sgpa-input"
        data-sem="${semNo}"
        placeholder="Enter SGPA"
        required
      />
    `;
    container.appendChild(card);
    const input = card.querySelector("input");
    attachDynamicInputEnterHandler(input);
    input.focus();
  }

  function addCycleTestRow(container) {
    dynamicRowCount += 1;
    const semNo = Math.ceil(dynamicRowCount / 2);
    const ctNo = dynamicRowCount % 2 === 1 ? 1 : 2;
    const card = document.createElement("div");
    card.className = "dynamic-row-card";
    card.innerHTML = `
      <div class="dynamic-row-title">Semester ${semNo} - Cycle Test ${ctNo}</div>
      <input
        type="text"
        class="form-input cycle-mark-input"
        data-sem="${semNo}"
        data-ct="${ctNo}"
        placeholder="Enter mark"
        required
      />
    `;
    container.appendChild(card);
    const input = card.querySelector("input");
    attachDynamicInputEnterHandler(input);
    input.focus();
  }

  function openAnswerModal(action) {
    if (!selectedRequest) return;
    activeAnswerAction = action;
    dynamicRowCount = 0;
    clearAnswerStatus();
    answerModalBody.innerHTML = "";

    const reqType = selectedRequest.request_type;

    if (action === "REJECTED") {
      answerModalTitle.textContent = "Reject Request";
      answerModalBody.innerHTML = `
        <div class="form-group">
          <label for="failure-msg-input" class="form-label">Rejection / Failure Reason</label>
          <input
            type="text"
            id="failure-msg-input"
            class="form-input"
            maxlength="280"
            placeholder="Enter reason"
            required
          />
        </div>
      `;
    } else if (reqType === "SEMESTER") {
      answerModalTitle.textContent = "Complete Semester Request";
      answerModalBody.innerHTML = `
        <div class="add-row-bar">
          <span class="form-label" style="margin-bottom:0;">Add Semester SGPA</span>
          <button type="button" id="add-dynamic-row" class="add-row-btn" aria-label="Add semester">+</button>
        </div>
        <div id="dynamic-rows" class="dynamic-rows"></div>
      `;
      const rowsContainer = document.getElementById("dynamic-rows");
      document
        .getElementById("add-dynamic-row")
        .addEventListener("click", () => addSemesterRow(rowsContainer));
    } else if (reqType === "CYCLE_TEST") {
      answerModalTitle.textContent = "Complete Cycle Test Request";
      answerModalBody.innerHTML = `
        <div class="add-row-bar">
          <span class="form-label" style="margin-bottom:0;">Add Cycle Test Mark</span>
          <button type="button" id="add-dynamic-row" class="add-row-btn" aria-label="Add cycle test">+</button>
        </div>
        <div id="dynamic-rows" class="dynamic-rows"></div>
      `;
      const rowsContainer = document.getElementById("dynamic-rows");
      document
        .getElementById("add-dynamic-row")
        .addEventListener("click", () => addCycleTestRow(rowsContainer));
    } else if (reqType === "MOBILE_NUMBER") {
      answerModalTitle.textContent = "Complete Mobile Number Request";
      answerModalBody.innerHTML = `
        <div class="form-group">
          <label for="description-input" class="form-label">Mobile Number</label>
          <input
            type="text"
            id="description-input"
            class="form-input"
            maxlength="280"
            placeholder="Enter mobile number"
            required
          />
        </div>
      `;
    } else if (reqType === "ADDRESS") {
      answerModalTitle.textContent = "Complete Address Request";
      answerModalBody.innerHTML = `
        <div class="form-group">
          <label for="description-input" class="form-label">Address</label>
          <input
            type="text"
            id="description-input"
            class="form-input"
            maxlength="280"
            placeholder="Enter address"
            required
          />
        </div>
      `;
    }

    detailModal.hidden = true;
    answerModal.hidden = false;
  }

  answerModalClose.addEventListener("click", closeAnswerModal);
  answerCancelBtn.addEventListener("click", closeAnswerModal);
  answerModal.addEventListener("click", (e) => {
    if (e.target === answerModal) closeAnswerModal();
  });

  btnCompleted.addEventListener("click", () => openAnswerModal("COMPLETED"));
  btnRejected.addEventListener("click", () => openAnswerModal("REJECTED"));

  answerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!selectedRequest || !activeAnswerAction) return;
    clearAnswerStatus();

    const payload = {
      chat_or_user_id: Number(selectedRequest.chat_or_user_id),
      request_id: Number(selectedRequest.request_id),
      status: activeAnswerAction,
      data: null,
      description: null,
      failure_msg: null,
    };

    const reqType = selectedRequest.request_type;

    if (activeAnswerAction === "REJECTED") {
      const reason = document.getElementById("failure-msg-input").value.trim();
      if (!reason) {
        showAnswerStatus("Please enter a rejection reason.", true);
        return;
      }
      payload.failure_msg = reason;
    } else if (reqType === "SEMESTER") {
      const inputs = answerModalBody.querySelectorAll(".semester-sgpa-input");
      if (inputs.length === 0) {
        showAnswerStatus("Please click + to add at least one semester.", true);
        return;
      }
      const rows = [];
      for (const input of inputs) {
        const val = input.value.trim();
        if (!val) {
          showAnswerStatus("Please fill in all SGPA fields.", true);
          input.focus();
          return;
        }
        rows.push({
          semister_no: Number(input.getAttribute("data-sem")),
          sgpa: val,
        });
      }
      payload.data = rows;
    } else if (reqType === "CYCLE_TEST") {
      const inputs = answerModalBody.querySelectorAll(".cycle-mark-input");
      if (inputs.length === 0) {
        showAnswerStatus("Please click + to add at least one cycle test.", true);
        return;
      }
      const rows = [];
      for (const input of inputs) {
        const val = input.value.trim();
        if (!val) {
          showAnswerStatus("Please fill in all mark fields.", true);
          input.focus();
          return;
        }
        rows.push({
          semister_no: Number(input.getAttribute("data-sem")),
          cycle_test_no: Number(input.getAttribute("data-ct")),
          mark: val,
        });
      }
      payload.data = rows;
    } else if (reqType === "MOBILE_NUMBER" || reqType === "ADDRESS") {
      const desc = document.getElementById("description-input").value.trim();
      if (!desc) {
        showAnswerStatus("Please enter a value.", true);
        return;
      }
      payload.description = desc;
    }

    answerSubmitBtn.disabled = true;
    answerSubmitBtn.textContent = "Submitting...";

    try {
      const response = await apiRequest("admin/requests/answer", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => ({}));

      if (!result.success) {
        showAnswerStatus(
          result.message || result.error || "Failed to submit answer.",
          true
        );
        return;
      }

      showStatus(result.message || "Request updated successfully.", false);
      closeAnswerModal();
      selectedRequest = null;
      fetchBtn.click();
    } catch (error) {
      showAnswerStatus("Unable to reach the server. Please try again.", true);
    } finally {
      answerSubmitBtn.disabled = false;
      answerSubmitBtn.textContent = "Submit";
    }
  });

  function renderRequests(records, selectedStatus) {
    if (!Array.isArray(records) || records.length === 0) {
      requestsContainer.innerHTML =
        '<p class="empty-state">No requests found for the selected filters.</p>';
      return;
    }

    const showUpdatedAt = selectedStatus === "COMPLETED";

    const table = document.createElement("table");
    table.className = "requests-table";
    table.innerHTML = `
      <thead>
        <tr>
          <th>Chat / User ID</th>
          <th>Requested Roll</th>
          <th>Created At (IST)</th>
          ${showUpdatedAt ? "<th>Updated At (IST)</th>" : ""}
          <th>Action</th>
        </tr>
      </thead>
      <tbody></tbody>
    `;

    const tbody = table.querySelector("tbody");
    records.forEach((record) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${record.chat_or_user_id ?? "-"}</td>
        <td>${record.requested_roll ?? "-"}</td>
        <td>${formatUtcToIst(record.created_at)}</td>
        ${showUpdatedAt ? `<td>${formatUtcToIst(record.updated_at)}</td>` : ""}
        <td><button type="button" class="view-btn">View</button></td>
      `;
      tr.querySelector(".view-btn").addEventListener("click", () => openModal(record));
      tbody.appendChild(tr);
    });

    const wrapper = document.createElement("div");
    wrapper.className = "table-wrapper";
    wrapper.appendChild(table);

    requestsContainer.innerHTML = "";
    requestsContainer.appendChild(wrapper);
  }

  fetchBtn.addEventListener("click", async () => {
    clearStatus();
    const requestType = requestTypeSelect.value;
    const status = requestStatusSelect.value;

    fetchBtn.disabled = true;
    fetchBtn.textContent = "Fetching...";

    try {
      const params = new URLSearchParams({
        request_type: requestType,
        status: status,
      });

      const response = await apiRequest(`admin/requests?${params.toString()}`, {
        method: "GET",
      });

      const result = await response.json().catch(() => ({}));

      if (!result.success) {
        showStatus(result.message || result.error || "Failed to fetch requests.", true);
        requestsContainer.innerHTML =
          '<p class="empty-state">Unable to load requests.</p>';
        return;
      }

      renderRequests(result.data, status);
    } catch (error) {
      showStatus("Unable to reach the server. Please try again.", true);
    } finally {
      fetchBtn.disabled = false;
      fetchBtn.textContent = "Fetch";
    }
  });
});
