import React, { useEffect, useState } from "react";
import Papa from "papaparse";

interface CsvRow {
    Lat: string;
    Month: string;
    Direction: string;
    CLTD: string;
}

const App: React.FC = () => {
    const [csvData, setCsvData] = useState<CsvRow[]>([]);
    const [lat, setLat] = useState("");
    const [month, setMonth] = useState("");
    const [direction, setDirection] = useState("");
    const [cltd, setCltd] = useState<string | null>(null);

    // โหลด CSV
    useEffect(() => {
        fetch("/data.csv")
            .then((res) => res.text())
            .then((csvText) => {
                Papa.parse<CsvRow>(csvText, {
                    header: true,
                    skipEmptyLines: true,
                    complete: (results) => {
                        // กรอง row ที่มีค่า undefined ใน column สำคัญ
                        const validRows = results.data.filter(
                            (r) => r.Lat && r.Month && r.Direction && r.CLTD
                        );
                        setCsvData(validRows);
                    },
                });
            });
    }, []);

    // คำนวณ CLTD
    const calculateCLTD = () => {
        if (!csvData.length || !lat || !month || !direction) return;

        const row = csvData.find((r) => {
            const latMatch = Number(r.Lat) === Number(lat);
            const monthMatch = r.Month
                ? r.Month.split("/").some((m) => m.toLowerCase().startsWith(month.toLowerCase()))
                : false;
            const directionMatch = r.Direction
                ? r.Direction.split("/").some((d) => d.toLowerCase() === direction.toLowerCase())
                : false;
            return latMatch && monthMatch && directionMatch;
        });

        setCltd(row ? row.CLTD : "ไม่พบข้อมูล");
    };

    // สร้าง options dropdown ป้องกัน undefined
    const latOptions = Array.from(new Set(csvData.map((r) => r.Lat).filter(Boolean)));
    const monthOptions = Array.from(
        new Set(csvData.flatMap((r) => (r.Month ? r.Month.split("/") : [])))
    );
    const directionOptions = Array.from(
        new Set(csvData.flatMap((r) => (r.Direction ? r.Direction.split("/") : [])))
    );

    return (
        <div style={{ fontFamily: "Arial", display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100vw' }}>
            <h1>CLTD Calculator</h1>

            <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
                <div>
                    <label>Lat:</label>
                    <select value={lat} onChange={(e) => setLat(e.target.value)}>
                        <option value="">--เลือก--</option>
                        {latOptions.map((l) => (
                            <option key={l} value={l}>
                                {l}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label>Month:</label>
                    <select value={month} onChange={(e) => setMonth(e.target.value)}>
                        <option value="">--เลือก--</option>
                        {monthOptions.map((m) => (
                            <option key={m} value={m}>
                                {m}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label>Direction:</label>
                    <select value={direction} onChange={(e) => setDirection(e.target.value)}>
                        <option value="">--เลือก--</option>
                        {directionOptions.map((d) => (
                            <option key={d} value={d}>
                                {d}
                            </option>
                        ))}
                    </select>
                </div>

                <button onClick={calculateCLTD}>คำนวณ</button>
            </div>

            <div style={{ marginTop: "20px", fontSize: "18px" }}>
                <strong>CLTD:</strong> {cltd !== null ? cltd : "-"}
            </div>
        </div>
    );
};

export default App;