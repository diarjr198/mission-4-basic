var hariNama = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
var bulanNama = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
];
var selectedPriority = "low";
var priorityOrder = { high: 0, medium: 1, low: 2 };

function getTanggalKey(dateObj) {
    var d = new Date(dateObj);
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
}

function getTanggalHariIni() {
    return getTanggalKey(new Date());
}

function formatLabel(dateObj) {
    var d = new Date(dateObj);
    return d.getDate() + " " + bulanNama[d.getMonth()] + " " + d.getFullYear();
}

function formatTanggalJam(dateObj) {
    var d = new Date(dateObj);
    var jam = String(d.getHours()).padStart(2, "0");
    var menit = String(d.getMinutes()).padStart(2, "0");
    return (
        d.getDate() +
        " " +
        bulanNama[d.getMonth()] +
        " " +
        d.getFullYear() +
        " • " +
        jam +
        ":" +
        menit
    );
}

function formatDurasi(ms) {
    var totalDetik = Math.floor(ms / 1000);
    var hari = Math.floor(totalDetik / 86400);
    var jam = Math.floor((totalDetik % 86400) / 3600);
    var menit = Math.floor((totalDetik % 3600) / 60);

    var hasil = [];
    if (hari > 0) hasil.push(hari + " hari");
    if (jam > 0) hasil.push(jam + " jam");
    if (menit > 0) hasil.push(menit + " menit");

    if (hasil.length === 0) {
        return "Kurang dari 1 menit";
    }

    return hasil.join(" ");
}

function simpanData(data) {
    localStorage.setItem("todoListData", JSON.stringify(data));
}

function muatData() {
    var raw = localStorage.getItem("todoListData");
    if (raw) {
        return JSON.parse(raw);
    }
    return [];
}

function tampilkanWaktu() {
    var now = new Date();
    document.getElementById("hari").textContent = hariNama[now.getDay()];
    document.getElementById("tanggal").textContent = formatLabel(now);
}

tampilkanWaktu();

function setPriority(level) {
    selectedPriority = level;
    var buttons = document.querySelectorAll(".priority-btn");
    buttons.forEach(function (btn) {
        btn.classList.remove("active");
    });
    document.querySelector(".priority-btn." + level).classList.add("active");
}

setPriority("low");

function tambahTodo() {
    var input = document.getElementById("inputTugas");
    var teks = input.value.trim();

    if (teks === "") {
        alert("Tugas tidak boleh kosong!");
        return;
    }

    var now = new Date();
    var todo = {
        id: Date.now(),
        teks: teks,
        priority: selectedPriority,
        selesai: false,
        waktuBuat: now.toISOString(),
        tanggalBuat: getTanggalKey(now),
        waktuSelesai: null,
    };

    var data = muatData();
    data.push(todo);
    simpanData(data);
    input.value = "";
    renderSemua();
}

function toggleSelesai(id) {
    var data = muatData();
    for (var i = 0; i < data.length; i++) {
        if (data[i].id === id) {
            data[i].selesai = !data[i].selesai;
            data[i].waktuSelesai = data[i].selesai
                ? new Date().toISOString()
                : null;
            break;
        }
    }
    simpanData(data);
    renderSemua();
}

function hapusItem(id) {
    var data = muatData();
    data = data.filter(function (t) {
        return t.id !== id;
    });
    simpanData(data);
    renderSemua();
}

function hapusTodoHariIni() {
    var data = muatData();
    var hariIni = getTanggalHariIni();
    var aktif = data.filter(function (t) {
        return !t.selesai && t.tanggalBuat === hariIni;
    });
    if (aktif.length === 0) {
        alert("Tidak ada tugas aktif hari ini untuk dihapus.");
        return;
    }
    var konfirmasi = confirm(
        "Yakin ingin menghapus semua to do list aktif hari ini?",
    );
    if (konfirmasi) {
        var sisa = data.filter(function (t) {
            return !(t.tanggalBuat === hariIni && !t.selesai);
        });
        simpanData(sisa);
        renderSemua();
    }
}

function resetSemua() {
    var konfirmasi = confirm(
        "Yakin ingin mereset semua data? Seluruh data to do list akan dihapus permanen.",
    );
    if (konfirmasi) {
        localStorage.removeItem("todoListData");
        renderSemua();
    }
}

function buatElTodo(todo) {
    var div = document.createElement("div");
    div.className = "todo-item bg-todo " + todo.priority;

    div.innerHTML =
        '<input type="checkbox" onchange="toggleSelesai(' +
        todo.id +
        ')">' +
        '<div class="item-body">' +
        '<div class="item-text">' +
        todo.teks +
        "</div>" +
        '<div class="item-meta">📅 Dibuat: ' +
        formatTanggalJam(todo.waktuBuat) +
        "</div>" +
        "</div>" +
        '<span class="priority-badge ' +
        todo.priority +
        '">' +
        todo.priority.toUpperCase() +
        "</span>" +
        '<button class="btn-delete-item" onclick="hapusItem(' +
        todo.id +
        ')">✕</button>';

    return div;
}

function buatElDone(todo) {
    var div = document.createElement("div");
    div.className = "todo-item bg-done " + todo.priority;

    var selesaiMeta = "";
    var durasiMeta = "";

    if (todo.waktuSelesai) {
        selesaiMeta =
            '<div class="item-meta">✅ Selesai: ' +
            formatTanggalJam(todo.waktuSelesai) +
            "</div>";

        var selisihMs = new Date(todo.waktuSelesai) - new Date(todo.waktuBuat);
        durasiMeta =
            '<div class="item-meta">⏳ Durasi pengerjaan: ' +
            formatDurasi(selisihMs) +
            "</div>";
    }

    div.innerHTML =
        '<div class="item-icon">✅</div>' +
        '<div class="item-body">' +
        '<div class="item-text crossed">' +
        todo.teks +
        "</div>" +
        '<div class="item-meta">📅 Dibuat: ' +
        formatTanggalJam(todo.waktuBuat) +
        "</div>" +
        selesaiMeta +
        durasiMeta +
        "</div>" +
        '<span class="priority-badge ' +
        todo.priority +
        '">' +
        todo.priority.toUpperCase() +
        "</span>" +
        '<button class="btn-delete-item" onclick="hapusItem(' +
        todo.id +
        ')">✕</button>';

    return div;
}

function buatElOverdue(todo) {
    var div = document.createElement("div");
    div.className = "todo-item bg-overdue " + todo.priority;

    div.innerHTML =
        '<div class="item-icon">⏰</div>' +
        '<div class="item-body">' +
        '<div class="item-text">' +
        todo.teks +
        "</div>" +
        '<div class="item-meta">📅 Dibuat: ' +
        formatTanggalJam(todo.waktuBuat) +
        "</div>" +
        '<div class="item-meta red">⚠️ Melewati batas hari pengerjaan!</div>' +
        "</div>" +
        '<span class="priority-badge ' +
        todo.priority +
        '">' +
        todo.priority.toUpperCase() +
        "</span>" +
        '<button class="btn-delete-item" onclick="hapusItem(' +
        todo.id +
        ')">✕</button>';

    return div;
}

function renderSemua() {
    var data = muatData();
    var hariIni = getTanggalHariIni();

    var todoItems = data.filter(function (t) {
        return !t.selesai && t.tanggalBuat === hariIni;
    });

    var doneItems = data.filter(function (t) {
        return t.selesai;
    });

    var overdueItems = data.filter(function (t) {
        return !t.selesai && t.tanggalBuat !== hariIni;
    });

    todoItems.sort(function (a, b) {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
    });

    doneItems.sort(function (a, b) {
        return (
            new Date(b.waktuSelesai || b.waktuBuat) -
            new Date(a.waktuSelesai || a.waktuBuat)
        );
    });

    overdueItems.sort(function (a, b) {
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
            return priorityOrder[a.priority] - priorityOrder[b.priority];
        }
        return new Date(a.waktuBuat) - new Date(b.waktuBuat);
    });

    var todoList = document.getElementById("todoList");
    todoList.innerHTML = "";
    if (todoItems.length === 0) {
        todoList.innerHTML =
            '<div class="empty-state">Belum ada tugas untuk hari ini.</div>';
    } else {
        todoItems.forEach(function (t) {
            todoList.appendChild(buatElTodo(t));
        });
    }

    var doneList = document.getElementById("doneList");
    doneList.innerHTML = "";
    if (doneItems.length === 0) {
        doneList.innerHTML =
            '<div class="empty-state">Belum ada tugas selesai.</div>';
    } else {
        doneItems.forEach(function (t) {
            doneList.appendChild(buatElDone(t));
        });
    }

    var overdueList = document.getElementById("overdueList");
    overdueList.innerHTML = "";
    if (overdueItems.length === 0) {
        overdueList.innerHTML =
            '<div class="empty-state">Tidak ada tugas yang terlambat.</div>';
    } else {
        overdueItems.forEach(function (t) {
            overdueList.appendChild(buatElOverdue(t));
        });
    }
}

renderSemua();
