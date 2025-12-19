"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "lucide-react"

// Master data untuk setiap channel
const CHANNEL_MASTERS: { [key: string]: string[] } = {
  "Channel 1": ["Master A1", "Master B1", "Master C1", "Master D1", "Master E1"],
  "Channel 2": ["Master A2", "Master B2", "Master C2", "Master D2", "Master E2"],
  "Channel 3": ["Master A3", "Master B3", "Master C3", "Master D3", "Master E3"],
  "Channel 4": ["Master A4", "Master B4", "Master C4", "Master D4", "Master E4"],
  "Channel 5": ["Master A5", "Master B5", "Master C5", "Master D5", "Master E5"],
  "Channel 6": ["Master A6", "Master B6", "Master C6", "Master D6", "Master E6"],
  "Channel 7": ["Master A7", "Master B7", "Master C7", "Master D7", "Master E7"],
  "Channel 8": ["Master A8", "Master B8", "Master C8", "Master D8", "Master E8"],
  "Channel 9": ["Master A9", "Master B9", "Master C9", "Master D9", "Master E9"],
  "Channel 10": ["Master A10", "Master B10", "Master C10", "Master D10", "Master E10"],
  "Channel 11": ["Master A11", "Master B11", "Master C11", "Master D11", "Master E11"],
  "Channel 12": ["Master A12", "Master B12", "Master C12", "Master D12", "Master E12"],
  "Channel 13": ["Master A13", "Master B13", "Master C13", "Master D13", "Master E13"],
  "Channel 14": ["Master A14", "Master B14", "Master C14", "Master D14", "Master E14"],
  "Channel 15": ["Master A15", "Master B15", "Master C15", "Master D15", "Master E15"],
  "Channel 16": ["Master A16", "Master B16", "Master C16", "Master D16", "Master E16"],
}

interface MasterStatus {
  name: string
  status: "OK" | "NG" | null
  remark: string
}

export default function InputFormPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)

  // Form data
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])
  const [shift, setShift] = useState("")
  const [npk, setNpk] = useState("")
  const [channel, setChannel] = useState("")
  const [masters, setMasters] = useState<MasterStatus[]>([])

  const handleContinue = () => {
    if (!shift || !npk || !channel) {
      alert("Semua field harus diisi!")
      return
    }

    // Initialize masters for selected channel
    const channelMasters = CHANNEL_MASTERS[channel] || []
    const initialMasters = channelMasters.map((name) => ({
      name,
      status: null,
      remark: "",
    }))
    setMasters(initialMasters)
    setStep(2)
  }

  const handleStatusChange = (index: number, status: "OK" | "NG") => {
    const newMasters = [...masters]
    newMasters[index].status = status
    if (status === "OK") {
      newMasters[index].remark = ""
    }
    setMasters(newMasters)
  }

  const handleRemarkChange = (index: number, remark: string) => {
    const newMasters = [...masters]
    newMasters[index].remark = remark
    setMasters(newMasters)
  }

  const handleSubmit = () => {
    // Check if all masters have status
    const allChecked = masters.every((m) => m.status !== null)
    if (!allChecked) {
      alert("Semua master harus memiliki status OK atau NG!")
      return
    }

    // Check if all NG have remarks
    const ngWithoutRemark = masters.some((m) => m.status === "NG" && !m.remark.trim())
    if (ngWithoutRemark) {
      alert("Semua master dengan status NG harus memiliki remark!")
      return
    }

    // Save to localStorage
    const existingData = JSON.parse(localStorage.getItem("qaData") || "[]")
    const newEntry = {
      id: Date.now(),
      date,
      shift,
      npk,
      channel,
      masters,
      timestamp: new Date().toISOString(),
    }
    existingData.push(newEntry)
    localStorage.setItem("qaData", JSON.stringify(existingData))

    alert("Data berhasil disimpan!")
    router.push("/dashboard")
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 text-white font-bold text-xl px-3 py-1 rounded">SKF</div>
            <span className="text-gray-700 font-medium">QA Master Management</span>
          </div>
          <nav className="flex gap-2">
            <Link href="/">
              <Button variant="ghost" size="sm" className="gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                  />
                </svg>
                Home
              </Button>
            </Link>
            <Link href="/input-form">
              <Button variant="default" size="sm" className="gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                Input Form
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
                Dashboard
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="p-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">QA Data Input Form</h1>
              <p className="text-sm text-gray-600">
                {step === 1
                  ? "Masukkan informasi dasar untuk mulai input data QA"
                  : `Input status master untuk ${channel}`}
              </p>
            </div>
            <Calendar className="w-8 h-8 text-blue-600" />
          </div>

          {step === 1 ? (
            <div className="space-y-6">
              <div>
                <Label htmlFor="date" className="text-sm font-medium text-gray-700 mb-1">
                  Tanggal <span className="text-red-500">*</span>
                </Label>
                <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1" />
              </div>

              <div>
                <Label htmlFor="shift" className="text-sm font-medium text-gray-700 mb-1">
                  Shift <span className="text-red-500">*</span>
                </Label>
                <Select value={shift} onValueChange={setShift}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Pilih Shift" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Shift 1">Shift 1</SelectItem>
                    <SelectItem value="Shift 2">Shift 2</SelectItem>
                    <SelectItem value="Shift 3">Shift 3</SelectItem>
                  </SelectContent>
                </Select>
                {!shift && <p className="text-xs text-red-500 mt-1">Shift harus dipilih</p>}
              </div>

              <div>
                <Label htmlFor="npk" className="text-sm font-medium text-gray-700 mb-1">
                  NPK (Nomor Pegawai) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="npk"
                  type="text"
                  placeholder="Masukkan NPK"
                  value={npk}
                  onChange={(e) => setNpk(e.target.value)}
                  className="mt-1"
                />
                {!npk && <p className="text-xs text-red-500 mt-1">NPK harus diisi</p>}
              </div>

              <div>
                <Label htmlFor="channel" className="text-sm font-medium text-gray-700 mb-1">
                  Channel <span className="text-red-500">*</span>
                </Label>
                <Select value={channel} onValueChange={setChannel}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Pilih Channel" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.keys(CHANNEL_MASTERS).map((ch) => (
                      <SelectItem key={ch} value={ch}>
                        {ch}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {!channel && <p className="text-xs text-red-500 mt-1">Channel harus dipilih</p>}
              </div>

              <Button
                onClick={handleContinue}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium"
                size="lg"
              >
                Lanjut ke Input Master
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Info Banner */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-blue-900">
                      <span className="font-semibold">
                        Perhatian: Jika status master adalah NG, remarks wajib diisi!
                      </span>
                      <br />
                      <span className="text-blue-700">{channel}</span> | Total Master: {masters.length}
                    </p>
                  </div>
                </div>
              </div>

              {/* Masters List */}
              <div className="space-y-4">
                {masters.map((master, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4 bg-white">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-medium text-gray-900">
                        {index + 1}. {master.name}
                      </h3>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant={master.status === "OK" ? "default" : "outline"}
                          onClick={() => handleStatusChange(index, "OK")}
                          className={
                            master.status === "OK"
                              ? "bg-green-600 hover:bg-green-700 text-white"
                              : "border-green-600 text-green-600 hover:bg-green-50"
                          }
                        >
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          OK
                        </Button>
                        <Button
                          size="sm"
                          variant={master.status === "NG" ? "destructive" : "outline"}
                          onClick={() => handleStatusChange(index, "NG")}
                          className={master.status === "NG" ? "" : "border-red-600 text-red-600 hover:bg-red-50"}
                        >
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                          NG
                        </Button>
                      </div>
                    </div>

                    {master.status === "NG" && (
                      <div>
                        <Label htmlFor={`remark-${index}`} className="text-sm font-medium text-gray-700 mb-1">
                          Remarks <span className="text-red-500">*</span>
                        </Label>
                        <textarea
                          id={`remark-${index}`}
                          rows={3}
                          className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Masukkan keterangan untuk status NG..."
                          value={master.remark}
                          onChange={(e) => handleRemarkChange(index, e.target.value)}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                  Kembali
                </Button>
                <Button onClick={handleSubmit} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
                    />
                  </svg>
                  Simpan Data
                </Button>
                <Link href="/dashboard">
                  <Button variant="outline">Lihat Dashboard</Button>
                </Link>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
