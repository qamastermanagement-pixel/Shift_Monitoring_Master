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
  1: ["Master A12", "Master B12", "Master C12", "Master D12", "Master E12"],
  2: ["Master A22", "Master B22", "Master C22", "Master D22", "Master E22"],
  3: ["Master A32", "Master B32", "Master C32", "Master D32", "Master E32"],
  4: ["Master A42", "Master B42", "Master C42", "Master D42", "Master E42"],
  5: ["Master A52", "Master B52", "Master C52", "Master D52", "Master E52"],
  6: ["Master A62", "Master B62", "Master C62", "Master D62", "Master E62"],
  7: ["Master A72", "Master B72", "Master C72", "Master D72", "Master E72"],
  8: ["Master A82", "Master B82", "Master C82", "Master D82", "Master E82"],
  9: ["Master A92", "Master B92", "Master C92", "Master D92", "Master E92"],
  10: ["Master A102", "Master B102", "Master C102", "Master D102", "Master E102"],
  11: ["Master A112", "Master B112", "Master C112", "Master D112", "Master E112"],
  12: ["Master A122", "Master B122", "Master C122", "Master D122", "Master E122"],
  13: ["Master A132", "Master B132", "Master C132", "Master D132", "Master E132"],
  14: ["Master A142", "Master B142", "Master C142", "Master D142", "Master E142"],
  15: ["Master A152", "Master B152", "Master C152", "Master D152", "Master E152"],
  16: ["Master A162", "Master B162", "Master C162", "Master D162", "Master E162"],
}

const CONFIG = {
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec",
}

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
    const response = await fetch(CONFIG.APPS_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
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
