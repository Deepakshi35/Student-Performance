
let students = JSON.parse(localStorage.getItem("students")) || [];

function addStudent() {
    const name = document.getElementById("studentName").value.trim();
    const id = document.getElementById("studentId").value.trim();
    const marks = Number(document.getElementById("studentMarks").value);
    const total = Number(document.getElementById("totalMarks").value);

    if (!name || !id || document.getElementById("studentMarks").value === "" || document.getElementById("totalMarks").value === "") {
        alert("Please fill all student details!");
        return;
    }

    if (marks < 0 || total <= 0 || marks > total) {
        alert("Please enter valid marks. Obtained marks cannot exceed total marks.");
        return;
    }

    if (students.some(student => student.id.toLowerCase() === id.toLowerCase())) {
        alert("This Student ID already exists!");
        return;
    }

    const percentage = (marks / total) * 100;

    let category;

    if (percentage >= 75) {
        category = "Advanced";
    } else if (percentage >= 40) {
        category = "Average";
    } else {
        category = "Slow Learner";
    }

    const student = {
        name,
        id,
        marks,
        total,
        percentage: percentage.toFixed(2),
        category
    };

    students.push(student);
    showStudentReaction(student);


    localStorage.setItem("students", JSON.stringify(students));

    displayStudents();

    document.getElementById("studentName").value = "";
    document.getElementById("studentId").value = "";
    document.getElementById("studentMarks").value = "";
    document.getElementById("totalMarks").value = "";
}

function displayStudents() {
    const table = document.getElementById("studentTable");

    table.innerHTML = "";

    students.forEach(student => {
        const row = document.createElement("tr");

        const values = [
            student.name,
            student.id,
            student.percentage + "%",
            student.category
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        table.appendChild(row);
    });

    updateDashboard();
}

function updateDashboard() {
    document.getElementById("totalStudents").textContent = students.length;

    document.getElementById("advancedStudents").textContent =
        students.filter(s => s.category === "Advanced").length;

    document.getElementById("averageStudents").textContent =
        students.filter(s => s.category === "Average").length;

    document.getElementById("slowStudents").textContent =
        students.filter(s => s.category === "Slow Learner").length;
}

displayStudents();

function showStudentReaction(student) {
    const box = document.getElementById("resultMessage");
    const emoji = document.getElementById("resultEmoji");
    const title = document.getElementById("resultTitle");
    const text = document.getElementById("resultText");
    const quote = document.getElementById("resultQuote");

    box.className = "result-message";

    if (student.category === "Advanced") {
        box.classList.add("advanced");
        emoji.textContent = "🥳";
        title.textContent = "Outstanding Work, " + student.name + "!";
        text.textContent = "Amazing! You scored " + student.percentage + "%. Keep shining and reaching for the stars!";
        quote.textContent = '"Success is the sum of small efforts repeated day in and day out."';
        celebrate();
    }

    else if (student.category === "Average") {
        box.classList.add("average");
        emoji.textContent = "😊";
        title.textContent = "Good Progress, " + student.name + "!";
        text.textContent = "You scored " + student.percentage + "%. You are doing well. Keep practising and aim higher!";
        quote.textContent = '"A little progress each day adds up to big results."';
    }

    else {
        box.classList.add("slow");
        emoji.textContent = "🥺";
        title.textContent = "Don't Give Up, " + student.name + "!";
        text.textContent = "You scored " + student.percentage + "%. Every learner has a different journey. Let's work together to improve!";
        quote.textContent = '"Mistakes are proof that you are trying. Believe in yourself!"';
    }

    box.style.animation = "none";
    void box.offsetWidth;
    box.style.animation = "slideIn 0.7s ease";
}

function celebrate() {
    const box = document.getElementById("resultEmoji");

    box.textContent = "🎉";
    setTimeout(() => {
        box.textContent = "🥳";
    }, 1200);
}

function exportToExcel() {
    if (students.length === 0) {
        alert("No student records available to export!");
        return;
    }

    const headers = [
        "Student Name",
        "Student ID",
        "Marks Obtained",
        "Total Marks",
        "Percentage",
        "Category"
    ];

    const rows = students.map(s => [
        s.name,
        s.id,
        s.marks,
        s.total,
        s.percentage + "%",
        s.category
    ]);

    const csv = [headers, ...rows]
        .map(row => row.map(value =>
            '"' + String(value).replace(/"/g, '""') + '"'
        ).join(","))
        .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Student_Performance_Report.csv";
    link.click();

    URL.revokeObjectURL(url);
}

function importExcel(event) {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
        alert("Please upload an Excel-compatible CSV file for now.");
        event.target.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = function(e) {
        const lines = e.target.result
            .replace(/^\uFEFF/, "")
            .trim()
            .split(/\r?\n/);

        const parseRow = line =>
            line.match(/("([^"]|"")*"|[^,]*)(,|$)/g)
                .map(value => value.replace(/,$/, "").replace(/^"|"$/g, "").replace(/""/g, '"'));

        const headers = parseRow(lines[0]).map(h => h.trim().toLowerCase());

        const nameIndex = headers.indexOf("student name");
        const idIndex = headers.indexOf("student id");
        const marksIndex = headers.indexOf("marks obtained");
        const totalIndex = headers.indexOf("total marks");

        if ([nameIndex, idIndex, marksIndex, totalIndex].includes(-1)) {
            alert("Excel columns are incorrect. Please use the exported template.");
            return;
        }

        let added = 0;

        lines.slice(1).forEach(line => {
            if (!line.trim()) return;

            const row = parseRow(line);

            const name = row[nameIndex]?.trim();
            const id = row[idIndex]?.trim();
            const marks = Number(row[marksIndex]);
            const total = Number(row[totalIndex]);

            if (!name || !id || !Number.isFinite(marks) ||
                !Number.isFinite(total) || total <= 0 ||
                marks < 0 || marks > total) return;

            if (students.some(s => s.id.toLowerCase() === id.toLowerCase())) return;

            const percentage = (marks / total) * 100;

            const category = percentage >= 75
                ? "Advanced"
                : percentage >= 40
                ? "Average"
                : "Slow Learner";

            students.push({
                name, id, marks, total,
                percentage: percentage.toFixed(2),
                category
            });

            added++;
        });

        localStorage.setItem("students", JSON.stringify(students));
        displayStudents();

        alert(added + " student records imported successfully!");

        event.target.value = "";
    };

    reader.readAsText(file);
}
