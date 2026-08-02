import { FormEvent, ReactNode, useMemo, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Download, Lightbulb, PiggyBank, Plus, ShieldCheck, Target, Trash2, Wallet } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/hooks/use-toast";

type TransactionType = "income" | "expense";
type Transaction = { id: string; type: TransactionType; title: string; category: string; amount: number; date: string };

const expenseCategories = ["السكن", "الطعام", "المواصلات", "الفواتير", "الصحة", "التعليم", "الترفيه", "أخرى"];
const incomeCategories = ["الراتب", "عمل حر", "استثمار", "مكافأة", "أخرى"];
const samples: Transaction[] = [
  { id: "1", type: "income", title: "الراتب الشهري", category: "الراتب", amount: 420000, date: "2026-08-01" },
  { id: "2", type: "expense", title: "إيجار المنزل", category: "السكن", amount: 110000, date: "2026-08-02" },
  { id: "3", type: "expense", title: "مشتريات أسبوعية", category: "الطعام", amount: 28000, date: "2026-08-03" },
  { id: "4", type: "income", title: "مشروع تصميم", category: "عمل حر", amount: 75000, date: "2026-08-05" },
  { id: "5", type: "expense", title: "إنترنت وكهرباء", category: "الفواتير", amount: 22000, date: "2026-08-06" },
];
const money = (value: number) => `${Math.round(value).toLocaleString("ar-YE")} ر.ي`;

export default function Mizan() {
  const [transactions, setTransactions] = useState<Transaction[]>(() => JSON.parse(localStorage.getItem("mizan-transactions") || "null") || samples);
  const [budget, setBudget] = useState(() => Number(localStorage.getItem("mizan-budget")) || 260000);
  const [goal, setGoal] = useState(() => Number(localStorage.getItem("mizan-goal")) || 150000);
  const [saved, setSaved] = useState(() => Number(localStorage.getItem("mizan-saved")) || 65000);
  const [form, setForm] = useState({ type: "expense" as TransactionType, title: "", category: "الطعام", amount: "", date: new Date().toISOString().slice(0, 10) });

  const persist = (items: Transaction[]) => { setTransactions(items); localStorage.setItem("mizan-transactions", JSON.stringify(items)); };
  const totals = useMemo(() => {
    const income = transactions.filter(t => t.type === "income").reduce((a, t) => a + t.amount, 0);
    const expenses = transactions.filter(t => t.type === "expense").reduce((a, t) => a + t.amount, 0);
    return { income, expenses, balance: income - expenses, available: Math.max(budget - expenses, 0) };
  }, [transactions, budget]);
  const categories = useMemo(() => Object.entries(transactions.filter(t => t.type === "expense").reduce<Record<string, number>>((a, t) => ({ ...a, [t.category]: (a[t.category] || 0) + t.amount }), {})).map(([name, value]) => ({ name, value })), [transactions]);
  const daily = useMemo(() => Object.entries(transactions.reduce<Record<string, { income: number; expense: number }>>((a, t) => {
    const day = t.date.slice(8); a[day] ||= { income: 0, expense: 0 }; a[day][t.type] += t.amount; return a;
  }, {})).sort(([a], [b]) => +a - +b).map(([day, values]) => ({ day, ...values })), [transactions]);
  const budgetPercent = budget ? Math.min(totals.expenses / budget * 100, 100) : 0;
  const goalPercent = goal ? Math.min(saved / goal * 100, 100) : 0;

  const add = (e: FormEvent) => {
    e.preventDefault(); const amount = Number(form.amount);
    if (!form.title.trim() || amount <= 0) return toast({ title: "بيانات غير مكتملة", description: "أدخل وصفاً ومبلغاً صحيحاً.", variant: "destructive" });
    persist([{ id: crypto.randomUUID(), ...form, amount }, ...transactions]);
    setForm({ ...form, title: "", amount: "" }); toast({ title: "تم حفظ العملية" });
  };
  const exportCsv = () => {
    const csv = ["type,title,category,amount,date", ...transactions.map(t => `${t.type},${t.title},${t.category},${t.amount},${t.date}`)].join("\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = "mizan-transactions.csv"; link.click(); URL.revokeObjectURL(url);
  };

  return <main dir="rtl" className="min-h-screen bg-slate-950 text-slate-100"><div className="mx-auto max-w-7xl px-4 py-7 sm:px-6">
    <header className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between"><div><div className="mb-2 flex items-center gap-2 text-emerald-400"><ShieldCheck className="h-5 w-5"/><span className="text-sm">بياناتك محفوظة على جهازك</span></div><h1 className="text-4xl font-black">ميزان</h1><p className="mt-2 text-slate-400">افهم دخلك، اضبط مصروفك، وابنِ ادخارك.</p></div><Button onClick={exportCsv} variant="outline" className="border-slate-700 bg-slate-900"><Download className="ml-2 h-4 w-4"/>تصدير CSV</Button></header>

    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"><Metric title="إجمالي الدخل" value={money(totals.income)} icon={<ArrowDownLeft/>} color="text-emerald-400"/><Metric title="إجمالي المصروف" value={money(totals.expenses)} icon={<ArrowUpRight/>} color="text-rose-400"/><Metric title="الرصيد الحالي" value={money(totals.balance)} icon={<Wallet/>} color="text-cyan-400"/><Metric title="المتاح من الميزانية" value={money(totals.available)} icon={<PiggyBank/>} color="text-amber-400"/></section>

    <section className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]"><Panel title="حركة الدخل والمصروف"><div className="h-72"><ResponsiveContainer><BarChart data={daily}><CartesianGrid strokeDasharray="3 3" opacity={.15}/><XAxis dataKey="day"/><YAxis tickFormatter={v => `${Math.round(v/1000)}k`}/><Tooltip formatter={(v:number) => money(v)}/><Bar dataKey="income" name="دخل" fill="#34d399" radius={[6,6,0,0]}/><Bar dataKey="expense" name="مصروف" fill="#fb7185" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div></Panel><Panel title="توزيع المصروفات"><div className="h-72"><ResponsiveContainer><PieChart><Pie data={categories} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100}>{categories.map((_, i) => <Cell key={i} fill={["#22c55e","#06b6d4","#f59e0b","#f43f5e","#8b5cf6"][i%5]}/>)}</Pie><Tooltip formatter={(v:number) => money(v)}/></PieChart></ResponsiveContainer></div></Panel></section>

    <section className="mt-6 grid gap-6 lg:grid-cols-3"><Card className="border-slate-800 bg-slate-900 text-slate-100 lg:col-span-2"><CardHeader><CardTitle>إضافة عملية</CardTitle></CardHeader><CardContent><form onSubmit={add} className="grid gap-4 md:grid-cols-2"><Field label="النوع"><Select value={form.type} onValueChange={(type:TransactionType) => setForm({...form,type,category:type === "income" ? "الراتب":"الطعام"})}><SelectTrigger className="border-slate-700 bg-slate-950"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="income">دخل</SelectItem><SelectItem value="expense">مصروف</SelectItem></SelectContent></Select></Field><Field label="الوصف"><Input className="border-slate-700 bg-slate-950" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="مثال: راتب أو إيجار"/></Field><Field label="التصنيف"><Select value={form.category} onValueChange={category=>setForm({...form,category})}><SelectTrigger className="border-slate-700 bg-slate-950"><SelectValue/></SelectTrigger><SelectContent>{(form.type === "income" ? incomeCategories : expenseCategories).map(c=><SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></Field><Field label="المبلغ"><Input type="number" min="1" className="border-slate-700 bg-slate-950" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})}/></Field><Field label="التاريخ"><Input type="date" className="border-slate-700 bg-slate-950" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></Field><div className="flex items-end"><Button className="w-full bg-emerald-500 text-slate-950 hover:bg-emerald-400"><Plus className="ml-2 h-4 w-4"/>حفظ</Button></div></form></CardContent></Card><Card className="border-emerald-500/20 bg-emerald-500/5 text-slate-100"><CardHeader><CardTitle className="flex gap-2"><Lightbulb className="text-amber-300"/>مستشارك المالي</CardTitle></CardHeader><CardContent className="space-y-4 leading-7 text-slate-300"><p>الادخار المقترح: <b className="text-emerald-400">{money(totals.income*.2)}</b>.</p><p>حد الإنفاق اليومي الآمن: <b className="text-cyan-400">{money(totals.available/30)}</b>.</p><p>{budgetPercent > 85 ? "تنبيه: اقتربت من سقف الميزانية." : "ميزانيتك مستقرة حالياً."}</p></CardContent></Card></section>

    <section className="mt-6 grid gap-6 lg:grid-cols-2"><Panel title="خطة الميزانية" icon={<Target className="text-cyan-400"/>}><Field label="ميزانية الشهر"><Input type="number" className="border-slate-700 bg-slate-950" value={budget} onChange={e=>{setBudget(+e.target.value);localStorage.setItem("mizan-budget",e.target.value)}}/></Field><div className="mt-5 mb-2 flex justify-between text-sm"><span>{budgetPercent.toFixed(0)}%</span><span>{money(totals.expenses)} من {money(budget)}</span></div><Progress value={budgetPercent}/></Panel><Panel title="هدف الادخار" icon={<PiggyBank className="text-emerald-400"/>}><div className="grid gap-4 sm:grid-cols-2"><Field label="الهدف"><Input type="number" className="border-slate-700 bg-slate-950" value={goal} onChange={e=>{setGoal(+e.target.value);localStorage.setItem("mizan-goal",e.target.value)}}/></Field><Field label="تم ادخاره"><Input type="number" className="border-slate-700 bg-slate-950" value={saved} onChange={e=>{setSaved(+e.target.value);localStorage.setItem("mizan-saved",e.target.value)}}/></Field></div><div className="mt-5 mb-2 flex justify-between text-sm"><span>{goalPercent.toFixed(0)}%</span><span>متبقٍ {money(Math.max(goal-saved,0))}</span></div><Progress value={goalPercent}/></Panel></section>

    <Card className="mt-6 border-slate-800 bg-slate-900 text-slate-100"><CardHeader><CardTitle>سجل العمليات</CardTitle></CardHeader><CardContent><Tabs defaultValue="all"><TabsList className="mb-4 bg-slate-950"><TabsTrigger value="all">الكل</TabsTrigger><TabsTrigger value="income">الدخل</TabsTrigger><TabsTrigger value="expense">المصروف</TabsTrigger></TabsList>{["all","income","expense"].map(tab=><TabsContent key={tab} value={tab}><div className="space-y-3">{transactions.filter(t=>tab === "all" || t.type === tab).map(t=><div key={t.id} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-4"><div><p className="font-semibold">{t.title}</p><p className="text-xs text-slate-500">{t.category} · {t.date}</p></div><div className="flex items-center gap-3"><b className={t.type === "income" ? "text-emerald-400":"text-rose-400"}>{t.type === "income" ? "+":"-"}{money(t.amount)}</b><Button size="icon" variant="ghost" onClick={()=>persist(transactions.filter(x=>x.id !== t.id))}><Trash2 className="h-4 w-4"/></Button></div></div>)}</div></TabsContent>)}</Tabs></CardContent></Card>
  </div></main>;
}

function Metric({title,value,icon,color}:{title:string;value:string;icon:ReactNode;color:string}) { return <Card className="border-slate-800 bg-slate-900 text-slate-100"><CardContent className="flex items-center justify-between p-5"><div><p className="text-sm text-slate-400">{title}</p><p className="mt-2 text-2xl font-black">{value}</p></div><div className={`rounded-2xl bg-slate-950 p-3 ${color}`}>{icon}</div></CardContent></Card> }
function Panel({title,children,icon}:{title:string;children:ReactNode;icon?:ReactNode}) { return <Card className="border-slate-800 bg-slate-900 text-slate-100"><CardHeader><CardTitle className="flex items-center gap-2">{icon}{title}</CardTitle></CardHeader><CardContent>{children}</CardContent></Card> }
function Field({label,children}:{label:string;children:ReactNode}) { return <div className="space-y-2"><Label>{label}</Label>{children}</div> }
