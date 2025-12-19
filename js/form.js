// Initialize form
document.addEventListener("DOMContentLoaded", () => {
  // Set today's date as default
  const today = new Date().toISOString().split("T")[0]
  document.getElementById("tanggal").value = today

  // Populate channel dropdown
  const channelSelect = document.getElementById("channel")
  for (let i = 1; i <= 16; i++) {
    const option = document.createElement("option")
    option.value = i
    option.textContent = `Channel ${i}`
    channelSelect.appendChild(option)
  }

  // Handle basic info form submission
  document.getElementById("basicInfoForm").addEventListener("submit", (e) => {
    e.preventDefault()
    goToStep2()
  })

  // Handle master check form submission
  document.getElementById("masterCheckForm").addEventListener("submit", (e) => {
    e.preventDefault()
    submitData()
  })
})

const CHANNEL_MASTERS = {
  1: ["Master 1", "Master 2", "Master 3"],
  2: ["Master 4", "Master 5", "Master 6"],
  // Add other channels and their masters here
  16: ["Master 48", "Master 49", "Master 50"],
}

const APPS_SCRIPT_URL = "https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec"

function goToStep2() {
  const tanggal = document.getElementById("tanggal").value
  const shift = document.getElementById("shift").value
  const npk = document.getElementById("npk").value
  const channel = document.getElementById("channel").value

  if (!tanggal || !shift || !npk || !channel) {
    alert("Semua field harus diisi!")
    return
  }

  // Store basic info in sessionStorage
  sessionStorage.setItem("tanggal", tanggal)
  sessionStorage.setItem("shift", shift)
  sessionStorage.setItem("npk", npk)
  sessionStorage.setItem("channel", channel)

  // Display selected channel info
  document.getElementById("selectedChannel").textContent = channel

  // Get masters for selected channel
  const masters = CHANNEL_MASTERS[channel]
  document.getElementById("totalMasters").textContent = masters.length

  // Generate master list
  const masterList = document.getElementById("masterList")
  masterList.innerHTML = ""

  masters.forEach((master, index) => {
    const masterItem = document.createElement("div")
    masterItem.className = "master-item"
    masterItem.innerHTML = `
            <div class="master-item-header">
                <div class="master-name">${index + 1}. ${master}</div>
                <div class="status-buttons">
                    <button type="button" class="btn-ok" onclick="selectStatus(${index}, 'OK')">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                        OK
                    </button>
                    <button type="button" class="btn-ng" onclick="selectStatus(${index}, 'NG')">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="15" y1="9" x2="9" y2="15"></line>
                            <line x1="9" y1="9" x2="15" y2="15"></line>
                        </svg>
                        NG
                    </button>
                </div>
            </div>
            <div class="remark-field" id="remark-${index}">
                <label class="form-label">Remarks <span class="required">*</span></label>
                <textarea class="remark-textarea" id="remark-text-${index}" placeholder="Tuliskan keterangan untuk status NG..."></textarea>
            </div>
        `
    masterList.appendChild(masterItem)
  })

  // Switch to step 2
  document.getElementById("step1").classList.remove("active")
  document.getElementById("step2").classList.add("active")
}

function goToStep1() {
  document.getElementById("step2").classList.remove("active")
  document.getElementById("step1").classList.add("active")
}

function selectStatus(index, status) {
  const masterItem = document.querySelectorAll(".master-item")[index]
  const okBtn = masterItem.querySelector(".btn-ok")
  const ngBtn = masterItem.querySelector(".btn-ng")
  const remarkField = document.getElementById(`remark-${index}`)

  // Remove active class from both buttons
  okBtn.classList.remove("active")
  ngBtn.classList.remove("active")

  // Add active class to selected button
  if (status === "OK") {
    okBtn.classList.add("active")
    remarkField.classList.remove("show")
    document.getElementById(`remark-text-${index}`).value = ""
  } else {
    ngBtn.classList.add("active")
    remarkField.classList.add("show")
  }

  // Store status
  okBtn.dataset.status = status
  ngBtn.dataset.status = status
}

async function submitData() {
  const channel = sessionStorage.getItem("channel")
  const masters = CHANNEL_MASTERS[channel]

  // Collect master check results
  const masterResults = []
  let allSelected = true

  for (let i = 0; i < masters.length; i++) {
    const masterItem = document.querySelectorAll(".master-item")[i]
    const okBtn = masterItem.querySelector(".btn-ok")
    const ngBtn = masterItem.querySelector(".btn-ng")
    const status = okBtn.classList.contains("active") ? "OK" : ngBtn.classList.contains("active") ? "NG" : null

    if (!status) {
      allSelected = false
      alert(`Mohon pilih status untuk ${masters[i]}`)
      return
    }

    let remark = ""
    if (status === "NG") {
      remark = document.getElementById(`remark-text-${i}`).value.trim()
      if (!remark) {
        alert(`Mohon isi remark untuk ${masters[i]} yang berstatus NG`)
        return
      }
    }

    masterResults.push({
      master: masters[i],
      status: status,
      remark: remark,
    })
  }

  // Prepare data to send
  const data = {
    tanggal: sessionStorage.getItem("tanggal"),
    shift: sessionStorage.getItem("shift"),
    npk: sessionStorage.getItem("npk"),
    channel: channel,
    masters: masterResults,
    timestamp: new Date().toISOString(),
  }

  // Show loading modal
  document.getElementById("loadingModal").classList.add("show")

  try {
    // Send data to Google Apps Script
    const response = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors", // Important for Google Apps Script
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    })

    // Hide loading modal
    document.getElementById("loadingModal").classList.remove("show")

    // Show success message
    alert("Data berhasil disimpan!")

    // Clear session storage
    sessionStorage.clear()

    // Redirect to dashboard
    window.location.href = "dashboard.html"
  } catch (error) {
    console.error("Error:", error)
    document.getElementById("loadingModal").classList.remove("show")
    alert("Gagal menyimpan data. Pastikan URL Google Apps Script sudah benar.")
  }
}
