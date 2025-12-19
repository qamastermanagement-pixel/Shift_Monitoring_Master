"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { TrendingUp, CheckCircle2, XCircle, Info } from "lucide-react"

interface MasterData {
  id: number
  date: string
  shift: string
  npk: string
  channel: string
  masters: Array<{
    name: string
    status: "OK" | "NG"
    remark: string
  }>
  timestamp: string
}

export default function DashboardPage() {
  const [qaData, setQaData] = useState<MasterData[]>([])
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split("T")[0])
  const [stats, setStats] = useState({
    totalChecked: 0,
    totalOK: 0,
    totalNG: 0,
    coverage: 0,
  })

  useEffect(() => {
    // Load data from localStorage
    const data = JSON.parse(localStorage.getItem("qaData") || "[]")
    setQaData(data)
    calculateStats(data, filterDate)
  }, [filterDate])

  const calculateStats = (data: MasterData[], date: string) => {
    const filteredData = data.filter((entry) => entry.date === date)

    let totalOK = 0
    let totalNG = 0
    let totalChecked = 0

    filteredData.forEach((entry) => {
      entry.masters.forEach((master) => {
        totalChecked++
        if (master.status === "OK") totalOK++
        if (master.status === "NG") totalNG++
      })
    })

    const totalPossible = 16 * 3 * 5 // 16 channels × 3 shifts × 5 masters
    const coverage = totalPossible > 0 ? (filteredData.length / 48) * 100 : 0

    setStats({
      totalChecked,
      totalOK,
      totalNG,
      coverage: Math.round(coverage * 10) / 10,
    })
  }

  const getChannelStatus = (channelName: string, shift: string) => {
    const entry = qaData.find((e) => e.channel === channelName && e.shift === shift && e.date === filterDate)

    if (!entry) return { status: "empty", ngCount: 0 }

    const ngCount = entry.masters.filter((m) => m.status === "NG").length
    return {
      status: ngCount > 0 ? "ng" : "ok",
      ngCount,
    }
  }

  const channels = Array.from({ length: 16 }, (_, i) => `Channel ${i + 1}`)
  const shifts = ["Shift 1", "Shift 2", "Shift 3"]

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
              <Button variant="ghost" size="sm" className="gap-2">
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
              <Button variant="default" size="sm" className="gap-2">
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">QA Master Dashboard</h1>
          <p className="text-gray-600">Monitor status quality assurance master untuk 16 channel di 3 shift</p>
        </div>

        {/* Date Filter */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Filter Tanggal</label>
          <Input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} className="max-w-xs" />
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Total Masters Checked</span>
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </div>
            <div className="text-3xl font-bold text-gray-900">{stats.totalChecked}</div>
            <p className="text-xs text-gray-500 mt-1">dari 8 entries</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Masters OK</span>
              <CheckCircle2 className="w-5 h-5 text-green-600" />
            </div>
            <div className="text-3xl font-bold text-green-600">{stats.totalOK}</div>
            <p className="text-xs text-gray-500 mt-1">
              {stats.totalChecked > 0 ? Math.round((stats.totalOK / stats.totalChecked) * 100) : 0}% OK Rate
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Masters NG</span>
              <XCircle className="w-5 h-5 text-red-600" />
            </div>
            <div className="text-3xl font-bold text-red-600">{stats.totalNG}</div>
            <p className="text-xs text-gray-500 mt-1">{stats.totalNG} entries with NG</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Coverage</span>
              <Info className="w-5 h-5 text-blue-600" />
            </div>
            <div className="text-3xl font-bold text-blue-600">{stats.coverage}%</div>
            <p className="text-xs text-gray-500 mt-1">8/48 check points</p>
          </Card>
        </div>

        {/* Channel Status Tracker */}
        <Card className="p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Channel Status Tracker</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-blue-600 text-white">
                  <th className="px-4 py-3 text-left font-semibold">Channel</th>
                  <th className="px-4 py-3 text-center font-semibold">Shift 1</th>
                  <th className="px-4 py-3 text-center font-semibold">Shift 2</th>
                  <th className="px-4 py-3 text-center font-semibold">Shift 3</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {channels.map((channel) => (
                  <tr key={channel} className="hover:bg-gray-50">
                    <td className="px-4 py-4 font-medium text-gray-900">{channel}</td>
                    {shifts.map((shift) => {
                      const { status, ngCount } = getChannelStatus(channel, shift)
                      return (
                        <td key={shift} className="px-4 py-4 text-center">
                          {status === "empty" ? (
                            <div className="inline-flex items-center justify-center w-12 h-12 bg-gray-200 rounded-full">
                              <span className="text-gray-400 text-xs">—</span>
                            </div>
                          ) : status === "ok" ? (
                            <div className="inline-flex items-center justify-center w-12 h-12 bg-green-500 rounded-full">
                              <CheckCircle2 className="w-6 h-6 text-white" />
                            </div>
                          ) : (
                            <div className="inline-flex flex-col items-center">
                              <div className="flex items-center justify-center w-12 h-12 bg-red-500 rounded-full mb-1">
                                <XCircle className="w-6 h-6 text-white" />
                              </div>
                              <span className="text-xs text-red-600 font-semibold">{ngCount} NG</span>
                            </div>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Master Status Distribution */}
        <Card className="p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Master Status Distribution</h2>
          <div className="flex items-center justify-center py-8">
            <div className="relative w-64 h-64">
              <svg viewBox="0 0 100 100" className="transform -rotate-90">
                {stats.totalChecked > 0 ? (
                  <>
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="20"
                      strokeDasharray={`${(stats.totalOK / stats.totalChecked) * 251.2} 251.2`}
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="#ef4444"
                      strokeWidth="20"
                      strokeDasharray={`${(stats.totalNG / stats.totalChecked) * 251.2} 251.2`}
                      strokeDashoffset={`-${(stats.totalOK / stats.totalChecked) * 251.2}`}
                    />
                  </>
                ) : (
                  <circle cx="50" cy="50" r="40" fill="none" stroke="#e5e7eb" strokeWidth="20" />
                )}
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-3xl font-bold text-gray-900">{stats.totalChecked}</div>
                  <div className="text-sm text-gray-600">Total</div>
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-center gap-8 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <span className="text-sm text-gray-700">
                OK: {stats.totalChecked > 0 ? Math.round((stats.totalOK / stats.totalChecked) * 100) : 0}%
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-500 rounded"></div>
              <span className="text-sm text-gray-700">
                NG: {stats.totalChecked > 0 ? Math.round((stats.totalNG / stats.totalChecked) * 100) : 0}%
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
