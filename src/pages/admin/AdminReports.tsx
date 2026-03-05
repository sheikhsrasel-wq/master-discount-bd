import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, ShoppingBag, Users, DollarSign, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

export default function AdminReports() {
  const [data, setData] = useState({
    revenue: [
      { name: 'Jan', value: 45000 },
      { name: 'Feb', value: 52000 },
      { name: 'Mar', value: 48000 },
      { name: 'Apr', value: 61000 },
      { name: 'May', value: 55000 },
      { name: 'Jun', value: 67000 },
    ],
    categories: [
      { name: 'Electronics', value: 45 },
      { name: 'Fashion', value: 25 },
      { name: 'Home', value: 15 },
      { name: 'Beauty', value: 10 },
      { name: 'Others', value: 5 },
    ]
  });

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-800">Reports & Analytics</h1>
        <button className="bg-white border px-4 py-2 rounded-lg font-bold text-slate-600 hover:bg-slate-50">
          Download PDF Report
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-emerald-100 text-emerald-600 rounded-xl">
              <DollarSign size={24} />
            </div>
            <div className="flex items-center gap-1 text-emerald-600 text-sm font-bold">
              <ArrowUpRight size={16} /> 12.5%
            </div>
          </div>
          <p className="text-slate-500 text-sm font-medium">Total Revenue</p>
          <h3 className="text-2xl font-bold text-slate-800 mt-1">৳328,000</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
              <ShoppingBag size={24} />
            </div>
            <div className="flex items-center gap-1 text-red-600 text-sm font-bold">
              <ArrowDownRight size={16} /> 3.2%
            </div>
          </div>
          <p className="text-slate-500 text-sm font-medium">Average Order Value</p>
          <h3 className="text-2xl font-bold text-slate-800 mt-1">৳4,250</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-purple-100 text-purple-600 rounded-xl">
              <Users size={24} />
            </div>
            <div className="flex items-center gap-1 text-emerald-600 text-sm font-bold">
              <ArrowUpRight size={16} /> 8.1%
            </div>
          </div>
          <p className="text-slate-500 text-sm font-medium">Customer Retention</p>
          <h3 className="text-2xl font-bold text-slate-800 mt-1">64%</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Revenue Chart */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border">
          <h4 className="text-lg font-bold mb-8 flex items-center gap-2">
            <TrendingUp className="text-emerald-600" /> Revenue Growth
          </h4>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.revenue}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="value" stroke="#10b981" strokeWidth={4} dot={{ r: 6, fill: '#10b981' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Distribution */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border">
          <h4 className="text-lg font-bold mb-8 flex items-center gap-2">
            <BarChart3 className="text-emerald-600" /> Sales by Category
          </h4>
          <div className="h-80 flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.categories}
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {data.categories.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-3">
              {data.categories.map((cat, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }}></div>
                  <span className="text-sm text-slate-600 font-medium">{cat.name}</span>
                  <span className="text-sm text-slate-400 ml-auto">{cat.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
