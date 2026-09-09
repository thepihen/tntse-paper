async function loadJson() {
    const response = await fetch("assets/res.json");
    const meta = await response.json();

    handleJson(meta);
}

function handleJson(meta) {
    const modelNames = {
        tntse: "TnTSE (proposed)",
        par: "Parallel",
        seq: "Sequential"
    };

    const container = document.getElementById("results");
    const fmt = x => Number(x).toFixed(2);
    // Get track names from the first model
    const tracks = Object.keys(meta[Object.keys(meta)[0]]);
    lastIdx = 1
    tracks.forEach( track => {
        const exampleModel = Object.keys(modelNames)[0];
        const trackData = meta[exampleModel][track];

        const tgts = trackData.tgts
            .split(",")
            .map(x => x.trim())
            .filter(Boolean);

        const ntgts = trackData.ntgts
            .split(",")
            .map(x => x.trim())
            .filter(Boolean);

        const eventsHtml = [...tgts, ...ntgts]
            .sort((a, b) => a.localeCompare(b))
            .map(label => tgts.includes(label) ? `<b>${label}</b>` : label)
            .join(", ");


            const section = document.createElement("div");
            section.className = "track-section";
            
            section.innerHTML = `
                <h3>${lastIdx}</h3>
                <p>Events: ${eventsHtml}</p>
                <p>
                Mixture: <Audio controls src='assets/${exampleModel}/${track}/mix.wav'> </Audio>
                GT Targets: <Audio controls src='assets/${exampleModel}/${track}/tg.wav'> </Audio>
                GT Non-Targets: <Audio controls src='assets/${exampleModel}/${track}/ntg.wav'> </Audio>
                GT Ambience: <Audio controls src='assets/${exampleModel}/${track}/an.wav'> </Audio>
                </p>
            `;
            lastIdx += 1
            const table = document.createElement("table");
            
            table.innerHTML = `
                <thead>
                    <tr>
                        <th>Configuration</th>
                        <th>SDR<sub>tgt</sub> (SDRi<sub>tgt</sub>)</th>
                        <th>SDR<sub>ntg</sub> (SDRi<sub>ntg</sub>)</th>
                        <th>SDR<sub>amb</sub> (SDRi<sub>amb</sub>)</th>
                    </tr>
                </thead>
            `;
            
            const tbody = document.createElement("tbody");
            const rowsInfo = [];
            let bestTgt = -Infinity;
            let bestNontgt = -Infinity;
            let bestAn = -Infinity;
            Object.keys(modelNames).forEach(modelKey => {
                const d = meta[modelKey][track];
            
                const row = document.createElement("tr");
            
                row.innerHTML = `
                    <td>${modelNames[modelKey]}</td>
                    <td>${fmt(d.tgt_sdr)} (${fmt(d.tgt_sdri)}) <Audio controls src='assets/${modelKey}/${track}/tg_pred.wav'> </td>
                    <td>${fmt(d.nontgt_sdr)} (${fmt(d.nontgt_sdri)}) <Audio controls src='assets/${modelKey}/${track}/ntg_pred.wav'> </td>
                    <td>${fmt(d.an_sdr)} (${fmt(d.an_sdri)}) <Audio controls src='assets/${modelKey}/${track}/an_pred.wav'> </td>
                `;
                rowsInfo.push({
                    row,
                    tgt: d.tgt_sdr,
                    nontgt: d.nontgt_sdr,
                    an: d.an_sdr
                });
                    
                bestTgt = Math.max(bestTgt, d.tgt_sdr);
                bestNontgt = Math.max(bestNontgt, d.nontgt_sdr);
                bestAn = Math.max(bestAn, d.an_sdr);
                    
                tbody.appendChild(row);
            });
            rowsInfo.forEach(info => {
                const cells = info.row.cells;
                
                if (info.tgt === bestTgt) {
                cells[1].innerHTML = `<strong>${cells[1].innerHTML}</strong>`;
                }
                
                if (info.nontgt === bestNontgt) {
                cells[2].innerHTML = `<strong>${cells[2].innerHTML}</strong>`;
                }
                
                if (info.an === bestAn) {
                cells[3].innerHTML = `<strong>${cells[3].innerHTML}</strong>`;
                }
            });
            table.appendChild(tbody);
            section.appendChild(table);
            
            container.appendChild(section);
    });
}

loadJson();