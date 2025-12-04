let allData = [];
let filteredData = [];

function filterCSVBlocks(csvText) {
    const lines = csvText.split("\n");
    const results = [];

    for (let i = 0; i < lines.length - 1; i++) {
        const currentLine = lines[i];
        const nextLine = lines[i + 1];

        if (currentLine.includes("0400") && nextLine.includes("0001")) {
            const kNummerMatch = currentLine.match(/0400\s+([KZM]\d+\.\d+|\d{8})/);
            const kNummer = kNummerMatch ? kNummerMatch[1] : "";

            const artikelMatch = nextLine.match(/0001\s+(.+)/);
            const artikel = artikelMatch ? artikelMatch[1].trim() : "";

            results.push({
                kNummer: kNummer,
                artikel: artikel,
            });

            i++;
        }
    }

    return results;
}

document.getElementById("csvFile").addEventListener("change", function (e) {
    const file = e.target.files[0];
    if (!file) return;

    document.getElementById("fileName").textContent = `Ausgewählt: ${file.name}`;
    document.getElementById("loading").style.display = "block";

    const reader = new FileReader();
    reader.onload = function (event) {
        const csvContent = event.target.result;
        allData = filterCSVBlocks(csvContent);
        filteredData = allData;

        setTimeout(() => {
            displayResults();
            document.getElementById("loading").style.display = "none";
            document.getElementById("results").style.display = "block";
        }, 500);
    };
    reader.readAsText(file);
});

function displayResults() {
    const tableBody = document.getElementById("tableBody");
    tableBody.innerHTML = "";

    filteredData.forEach((item) => {
        const row = document.createElement("tr");
        row.innerHTML = `
                    <td><strong>${item.kNummer}</strong></td>
                    <td>${item.artikel}</td>
                `;
        tableBody.appendChild(row);
    });

    document.getElementById("totalCount").textContent = allData.length;
    const migCount = allData.filter((item) => item.migNummer).length;
}

document.getElementById("searchInput").addEventListener("input", function (e) {
    const searchTerm = e.target.value.toLowerCase();

    filteredData = allData.filter((item) => {
        return (
            item.kNummer.toLowerCase().includes(searchTerm) ||
            item.artikel.toLowerCase().includes(searchTerm)
        );
    });

    displayResults();
});

document.getElementById("exportBtn").addEventListener("click", function () {
    const csv =
        "K-Nummer;Artikel\n" +
        filteredData.map((item) => `${item.kNummer} - ${item.artikel}`).join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "inventur_export.csv";
    link.click();
});
