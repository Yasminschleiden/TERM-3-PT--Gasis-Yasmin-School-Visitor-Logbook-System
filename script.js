
// GET SAVED VISITOR RECORDS
let visitors = JSON.parse(
    localStorage.getItem("schoolVisitors") || "[]"
);

// SAVE RECORDS
function saveVisitors() {
    localStorage.setItem(
        "schoolVisitors",
        JSON.stringify(visitors)
    );
}

// FORMAT DATE
function today() {
    return new Date().toLocaleDateString();
}

// DISPLAY CURRENT DATE
document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-PH", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });

// NAVIGATION
function showPage(page, element) {

    document.querySelectorAll(".page").forEach(p => {
        p.classList.add("hidden");
    });

    document.getElementById(page).classList.remove("hidden");

    document.querySelectorAll(".sidebar a").forEach(a => {
        a.classList.remove("active");
    });

    element.classList.add("active");

    updateDashboard();
    displayVisitors();
}

// REGISTER VISITOR
document.getElementById("visitorForm").addEventListener(
    "submit",
    function(e) {

        e.preventDefault();

        const visitor = {
            id: Date.now(),
            name: document.getElementById("name").value.trim(),
            contact: document.getElementById("contact").value.trim(),
            address: document.getElementById("address").value.trim(),
            purpose: document.getElementById("purpose").value,
            person: document.getElementById("person").value.trim(),
            type: document.getElementById("visitorType").value,
            remarks: document.getElementById("remarks").value.trim(),
            date: today(),
            timeIn: new Date().toLocaleTimeString(),
            timeOut: "",
            status: "Inside"
        };

        if (!visitor.name || !visitor.purpose || !visitor.person) {
            alert("Please complete all required fields.");
            return;
        }

        visitors.push(visitor);

        saveVisitors();

        alert("Visitor successfully registered!");

        this.reset();

        updateDashboard();
        displayVisitors();

        showPage(
            "records",
            document.querySelectorAll(".sidebar a")[2]
        );
    }
);

// DISPLAY VISITORS
function displayVisitors() {

    const table = document.getElementById("visitorTable");
    const search = document.getElementById("search").value.toLowerCase();

    table.innerHTML = "";

    visitors
    .filter(v => v.name.toLowerCase().includes(search))
    .slice()
    .reverse()
    .forEach(v => {

        const row = document.createElement("tr");

        const values = [
            v.name,
            v.contact || "-",
            v.purpose,
            v.person,
            v.date,
            v.timeIn,
            v.timeOut || "-",
            v.status
        ];

        values.forEach((value, index) => {

            const cell = document.createElement("td");

            if (index === 7) {

                const badge = document.createElement("span");

                badge.className = v.status === "Inside"
                    ? "status"
                    : "status completed";

                badge.textContent = v.status;

                cell.appendChild(badge);

            } else {
                cell.textContent = value;
            }

            row.appendChild(cell);
        });

        const action = document.createElement("td");

        if (v.status === "Inside") {

            const outButton = document.createElement("button");

            outButton.className = "out-btn";
            outButton.textContent = "Time Out";
            outButton.onclick = () => timeOut(v.id);

            action.appendChild(outButton);
        }

        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.style.marginLeft = "5px";
        deleteButton.onclick = () => deleteVisitor(v.id);

        action.appendChild(deleteButton);
        row.appendChild(action);

        table.appendChild(row);
    });
}

// SEARCH VISITORS
document.getElementById("search").addEventListener(
    "input",
    displayVisitors
);

// TIME OUT
function timeOut(id) {

    const visitor = visitors.find(v => v.id === id);

    if (!visitor) return;

    if (confirm("Record this visitor's time out?")) {

        visitor.timeOut = new Date().toLocaleTimeString();
        visitor.status = "Completed";

        saveVisitors();
        displayVisitors();
        updateDashboard();
    }
}

// DELETE VISITOR
function deleteVisitor(id) {

    if (confirm("Are you sure you want to delete this record?")) {

        visitors = visitors.filter(v => v.id !== id);

        saveVisitors();
        displayVisitors();
        updateDashboard();
    }
}

// UPDATE DASHBOARD
function updateDashboard() {

    const todayVisitors = visitors.filter(
        v => v.date === today()
    );

    document.getElementById("totalVisitors").textContent =
        todayVisitors.length;

    document.getElementById("insideVisitors").textContent =
        todayVisitors.filter(v => v.status === "Inside").length;

    document.getElementById("completedVisitors").textContent =
        todayVisitors.filter(v => v.status === "Completed").length;
}

// EXPORT CSV
function exportCSV() {

    if (visitors.length === 0) {
        alert("No visitor records to export.");
        return;
    }

    const headers = [
        "Name", "Contact", "Address", "Purpose",
        "Person to Visit", "Visitor Type", "Remarks",
        "Date", "Time In", "Time Out", "Status"
    ];

    const escapeCSV = value =>
        '"' + String(value ?? "").replace(/"/g, '""') + '"';

    const rows = visitors.map(v => [
        v.name, v.contact, v.address, v.purpose,
        v.person, v.type, v.remarks, v.date,
        v.timeIn, v.timeOut, v.status
    ]);

    const csv = [headers, ...rows]
        .map(row => row.map(escapeCSV).join(","))
        .join("\n");

    const blob = new Blob(
        ["\uFEFF" + csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = "School_Visitor_Records.csv";
    link.click();

    URL.revokeObjectURL(link.href);
}

// INITIALIZE
updateDashboard();
displayVisitors();
