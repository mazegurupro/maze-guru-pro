let soal = [];

// AUTOLOAD
if (localStorage.getItem("backupSoal")) {
    const d = JSON.parse(localStorage.getItem("backupSoal"));
    soal = d.soal || [];
    window.onload = () => {
        waGuru.value = d.wa;
        durasi.value = d.durasi;
        render();
    }
}

function autoSave() {
    localStorage.setItem("backupSoal", JSON.stringify({
        wa: waGuru.value,
        durasi: durasi.value,
        soal
    }));
}

// ===== Render =====
function render() {
    autoSave();

    let html = "";
    soal.forEach((s,i)=>{
        html += `
        <div class="soal-card">
            <button class="red" onclick="hapus(${i})">Hapus</button>

            <label>Soal:</label>
            <textarea oninput="soal[${i}].text=this.value; autoSave();">${s.text}</textarea>

            <label>Gambar:</label>
            <input type="file" accept="image/*" onchange="loadImg(event,${i})">`;

        if (s.img) html += `<img src="${s.img}" class="imgSoal">`;

        if (s.type === "pg") {
            ["A","B","C","D"].forEach(o => {
                html += `<label>Opsi ${o}</label>
                <input value="${s[o]}" oninput="soal[${i}]['${o}']=this.value; autoSave();">`;
            });

            html += `
            <label>Kunci Jawaban</label>
            <select oninput="soal[${i}].jawaban=this.value; autoSave();">
                <option ${s.jawaban=='A'?'selected':''}>A</option>
                <option ${s.jawaban=='B'?'selected':''}>B</option>
                <option ${s.jawaban=='C'?'selected':''}>C</option>
                <option ${s.jawaban=='D'?'selected':''}>D</option>
            </select>`;
        }

        html += `</div>`;
    });

    document.getElementById("listSoal").innerHTML = html;
}

// ===== Tambah Soal =====
function addEssai() {
    soal.push({type:"essai", text:"", img:null});
    render();
}

function addPG() {
    soal.push({type:"pg", text:"", A:"", B:"", C:"", D:"", jawaban:"A", img:null});
    render();
}

function hapus(i) {
    soal.splice(i,1);
    render();
}

// ===== Gambar =====
function loadImg(e, i) {
    let f = e.target.files[0];
    let r = new FileReader();
    r.onload = p => {
        soal[i].img = p.target.result;
        render();
    }
    r.readAsDataURL(f);
}

// ===== Backup =====
function saveBackup() {
    const blob = new Blob([JSON.stringify({
        wa: waGuru.value,
        durasi: durasi.value,
        soal
    })], {type:"application/json"});

    let a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "backup.json";
    a.click();
}

function loadBackup(e) {
    let r = new FileReader();
    r.onload = () => {
        let d = JSON.parse(r.result);
        waGuru.value = d.wa;
        durasi.value = d.durasi;
        soal = d.soal;
        render();
    }
    r.readAsText(e.target.files[0]);
}

// ===== Import Excel (opsional) =====
function importExcel(evt) {
    const file = evt.target.files[0];
    const reader = new FileReader();

    reader.onload = function(e) {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, {type: "array"});
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet);

        rows.forEach(r=>{
            if (r.type === "essai")
                soal.push({type:"essai", text:r.text||"", img:null});

            if (r.type === "pg")
                soal.push({
                    type:"pg",
                    text:r.text||"",
                    A:r.A||"",
                    B:r.B||"",
                    C:r.C||"",
                    D:r.D||"",
                    jawaban:r.jawaban||"A",
                    img:null
                });
        });

        render();
    };

    reader.readAsArrayBuffer(file);
}

// ===== Export Soal ke soal.html =====
function exportSoal() {
    fetch("soal-template.html")
        .then(r => r.text())
        .then(t => {

            t = t.replace("SOAL_DATA", JSON.stringify(soal))
                 .replace("WA_GURU", `"${waGuru.value}"`)
                 .replace("DURASI", durasi.value);

            const blob = new Blob([t], {type:"text/html"});
            let a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = "soal.html";
            a.click();
        });
}
