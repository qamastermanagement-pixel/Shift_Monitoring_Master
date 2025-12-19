import { Chart } from "@/components/ui/chart"
let allData = []
let chartInstance = null
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec" // Declare APPS_SCRIPT_URL here

document.addEventListener("DOMContentLoaded", () => {
  // Set today's date as default filter
  const today = new Date().toISOString().split("T")[0]
  document.getElementById("filterDate").value = today

  // Load data
  loadData()

  // Filter date change listener
  document.getElementById("filterDate").addEventListener("change", () => {
    filterAndDisplayData()
  })
})

async function loadData() {
  try {
    // Fetch data from Google Apps Script
    const response = await fetch(`${APPS_SCRIPT_URL}?action=getData`)
    allData = await response.json()

    filterAndDisplayData()
  } catch (error) {
    console.error("Error loading data:", error)
    // Use sample data for testing if API fails
    allData = [
      {
        tanggal: new Date().toISOString().split("T")[0],
        shift: "1",
        channel: "1",
        masters: [
          { master: "Master A12", status: "NG", remark: "Ada masalah di komponen" },
          { master: "Master B12", status: "OK", remark: "" },
          { master: "Master C12", status: "OK", remark: "" },
          { master: "Master D12", status: "OK", remark: "" },
          { master: "Master E12", status: "OK", remark: "" },
        ],
      },
      {
        tanggal: new Date().toISOString().split("T")[0],
        shift: "2",
        channel: "1",
        masters: [
          { master: "Master A12", status: "OK", remark: "" },
          { master: "Master B12", status: "OK", remark: "" },
          { master: "Master C12", status: "OK", remark: "" },
          { master: "Master D12", status: "OK", remark: "" },
          { master: "Master E12", status: "OK", remark: "" },
        ],
      },
    ]

    filterAndDisplayData()
  }
}

function filterAndDisplayData() {
  const filterDate = document.getElementById("filterDate").value

  // Filter data by date
  const filteredData = allData.filter((entry) => entry.tanggal === filterDate)

  // Update stats
  updateStats(filteredData)

  // Update channel table
  updateChannelTable(filteredData)

  // Update chart
  updateChart(filteredData)
}

function updateStats(data) {
  let totalMasters = 0
  let okCount = 0
  let ngCount = 0
  let entriesWithNG = 0

  data.forEach((entry) => {
    let hasNG = false
    entry.masters.forEach((master) => {
      totalMasters++
      if (master.status === "OK") {
        okCount++
      } else {
        ngCount++
        hasNG = true
      }
    })
    if (hasNG) entriesWithNG++
  })

  const okRate = totalMasters > 0 ? Math.round((okCount / totalMasters) * 100) : 0
  const coverage = Math.round((data.length / 48) * 100)

  document.getElementById("totalChecked").textContent = totalMasters
  document.getElementById("mastersOk").textContent = okCount
  document.getElementById("okRate").textContent = okRate
  document.getElementById("mastersNg").textContent = ngCount
  document.getElementById("ngCount").textContent = entriesWithNG
  document.getElementById("coverage").textContent = `${coverage}%`
  document.getElementById("checkPoints").textContent = data.length
}

function updateChannelTable(data) {
  const tableBody = document.getElementById("channelTable")
  tableBody.innerHTML = ""

  // Create status map
  const statusMap = {}
  data.forEach((entry) => {
    const key = `${entry.channel}-${entry.shift}`
    const ngCount = entry.masters.filter((m) => m.status === "NG").length
    const allOK = ngCount === 0
    statusMap[key] = { allOK, ngCount }
  })

  // Generate table rows for 16 channels
  for (let channel = 1; channel <= 16; channel++) {
    const row = document.createElement("tr")
    row.innerHTML = `
            <td><strong>Channel ${channel}</strong></td>
            ${generateShiftCell(statusMap, channel, 1)}
            ${generateShiftCell(statusMap, channel, 2)}
            ${generateShiftCell(statusMap, channel, 3)}
        `
    tableBody.appendChild(row)
  }
}

function generateShiftCell(statusMap, channel, shift) {
  const key = `${channel}-${shift}`
  const status = statusMap[key]

  if (!status) {
    return `<td><span class="status-indicator empty">-</span></td>`
  }

  if (status.allOK) {
    return `<td><span class="status-indicator ok">✓</span></td>`
  } else {
    return `<td><span class="status-indicator ng">${status.ngCount}</span></td>`
  }
}

function updateChart(data) {
  let okCount = 0
  let ngCount = 0

  data.forEach((entry) => {
    entry.masters.forEach((master) => {
      if (master.status === "OK") okCount++
      else ngCount++
    })
  })

  const ctx = document.getElementById("statusChart").getContext("2d")

  // Destroy existing chart if exists
  if (chartInstance) {
    chartInstance.destroy()
  }

  // Create new chart
  chartInstance = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: ["OK Masters", "NG Masters"],
      datasets: [
        {
          data: [okCount, ngCount],
          backgroundColor: ["#10B981", "#EF4444"],
          borderWidth: 0,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          callbacks: {
            label: (context) => {
              const label = context.label || ""
              const value = context.parsed || 0
              const total = context.dataset.data.reduce((a, b) => a + b, 0)
              const percentage = total > 0 ? Math.round((value / total) * 100) : 0
              return `${label}: ${value} (${percentage}%)`
            },
          },
        },
      },
    },
  })
}
