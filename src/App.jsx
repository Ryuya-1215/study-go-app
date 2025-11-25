import React, { useState, useEffect, useMemo } from 'react';
import { 
  Calendar as CalendarIcon, 
  CheckSquare, 
  DollarSign, 
  Plane, 
  Search, 
  BookOpen, 
  ExternalLink,
  ChevronRight,
  Shield,
  Briefcase,
  Menu,
  X,
  Plus,
  Trash2
} from 'lucide-react';

// --- UTILS & DATA ---

// 簡易的な通貨マッピング
const CURRENCY_MAP = {
  US: 'USD', GB: 'GBP', CA: 'CAD', AU: 'AUD', NZ: 'NZD', 
  FR: 'EUR', DE: 'EUR', ES: 'EUR', IT: 'EUR', KR: 'KRW', CN: 'CNY', SG: 'SGD'
};

// デフォルトの持ち物リスト
const INITIAL_PACKING_LIST = [
  { id: 'p1', text: 'パスポート (有効期限確認)', category: '必需品', checked: false },
  { id: 'p2', text: '航空券 (eチケット控え)', category: '必需品', checked: false },
  { id: 'p3', text: '入学許可証 (原本/コピー)', category: '書類', checked: false },
  { id: 'p4', text: '海外旅行保険証書', category: '書類', checked: false },
  { id: 'p5', text: 'Visa発給通知書', category: '書類', checked: false },
  { id: 'p6', text: '常備薬・英文処方箋', category: '健康', checked: false },
  { id: 'p7', text: '変換プラグ (全世界対応推奨)', category: 'ガジェット', checked: false },
  { id: 'p8', text: 'SIMフリースマホ', category: 'ガジェット', checked: false },
  { id: 'p9', text: '日本食 (フリーズドライ等)', category: '生活', checked: false },
  { id: 'p10', text: 'クレジットカード (2枚以上)', category: '必需品', checked: false },
];

// タスク生成ロジック
const generateTasks = (departureDate, hasAcceptance) => {
  if (!departureDate) return [];
  
  const dept = new Date(departureDate);
  const tasks = [
    { id: 't1', title: 'パスポート更新・取得', daysBefore: 180, category: 'Basic', done: true },
    { id: 't2', title: '英語スコア (IELTS/TOEFL) 提出', daysBefore: 150, category: 'Study', done: true },
    { id: 't3', title: '提携校への願書提出 (Nomination)', daysBefore: 120, category: 'Study', done: false },
    { id: 't4', title: '航空券の価格調査開始', daysBefore: 100, category: 'Travel', done: false },
    { id: 't5', title: '海外留学保険の比較・加入', daysBefore: 60, category: 'Insurance', done: false },
    { id: 't6', title: '歯科検診・予防接種', daysBefore: 45, category: 'Health', done: false },
    { id: 't7', title: '外貨両替・カード準備', daysBefore: 30, category: 'Money', done: false },
    { id: 't8', title: '現地SIM/Wi-Fiの手配', daysBefore: 14, category: 'Travel', done: false },
    { id: 't9', title: '役所での海外転出届', daysBefore: 14, category: 'Admin', done: false },
  ];

  if (hasAcceptance) {
    tasks.push(
      { id: 'v1', title: '【重要】Visa申請書類作成', daysBefore: 90, category: 'Visa', highlight: true, done: false },
      { id: 'v2', title: '【重要】大使館面接予約', daysBefore: 85, category: 'Visa', highlight: true, done: false },
      { id: 'v3', title: '入学金・寮費の送金', daysBefore: 80, category: 'Money', done: false }
    );
  }

  return tasks.map(task => {
    const deadline = new Date(dept);
    deadline.setDate(dept.getDate() - task.daysBefore);
    return { ...task, deadline };
  }).sort((a, b) => a.deadline - b.deadline);
};

// --- COMPONENTS ---

const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-200 p-5 ${className}`}>
    {children}
  </div>
);

const SectionHeader = ({ title, subtitle }) => (
  <div className="mb-4">
    <h2 className="text-lg font-bold text-slate-800">{title}</h2>
    {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
  </div>
);

// 1. Dashboard Tab
const Dashboard = ({ departureDate, tasks, toggleTask }) => {
  if (!departureDate) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center p-6 bg-slate-50 rounded-xl border-2 border-dashed border-slate-300">
        <CalendarIcon className="w-12 h-12 text-slate-300 mb-3" />
        <h3 className="text-slate-600 font-bold text-lg mb-1">留学スケジュールを作成</h3>
        <p className="text-slate-500 text-sm">下のメニューの「設定」から<br/>出発日と国を登録してください</p>
      </div>
    );
  }

  const daysLeft = Math.ceil((new Date(departureDate) - new Date()) / (1000 * 60 * 60 * 24));

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex justify-between items-end">
          <div>
            <p className="text-indigo-200 text-xs font-bold uppercase tracking-wider mb-1">Countdown</p>
            <h2 className="text-3xl font-bold">残り {daysLeft} 日</h2>
            <p className="text-sm text-indigo-100 mt-1">出発: {departureDate}</p>
          </div>
          <Plane className="opacity-20 transform -rotate-45" size={48} />
        </div>
      </div>

      <div>
        <h3 className="font-bold text-slate-700 mb-3 flex items-center gap-2">
          <CheckSquare size={18} />
          準備タスク (自動生成)
        </h3>
        <div className="space-y-3">
          {tasks.map((task) => {
            const isPast = new Date() > task.deadline && !task.done;
            return (
              <div key={task.id} className={`flex items-start gap-3 p-4 rounded-xl border transition-all ${
                task.done ? 'bg-slate-50 border-slate-100 opacity-60' : 
                task.highlight ? 'bg-red-50 border-red-200 shadow-sm' : 'bg-white border-slate-200'
              }`}>
                <div className="flex flex-col items-center pt-1 min-w-[40px]">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">{task.deadline.toLocaleDateString('ja-JP', {month:'short'})}</span>
                  <span className={`text-lg font-bold ${isPast ? 'text-red-500' : 'text-slate-700'}`}>{task.deadline.getDate()}</span>
                </div>
                
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h4 className={`text-sm font-bold mb-1 ${task.done ? 'line-through text-slate-400' : 'text-slate-800'}`}>{task.title}</h4>
                    {task.highlight && !task.done && <Shield size={14} className="text-red-500 flex-shrink-0" />}
                  </div>
                  <div className="flex gap-2">
                     <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 rounded text-slate-500">{task.category}</span>
                     {isPast && <span className="text-[10px] text-red-500 font-bold">期限切れ</span>}
                  </div>
                </div>

                <button onClick={() => toggleTask(task.id)} className={`w-6 h-6 rounded border flex items-center justify-center flex-shrink-0 transition-colors ${
                  task.done ? 'bg-green-500 border-green-500' : 'bg-white border-slate-300'
                }`}>
                  {task.done && <CheckSquare size={14} className="text-white" />}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// 2. Packing Tab (NEW)
const PackingTab = () => {
  const [items, setItems] = useState(INITIAL_PACKING_LIST);
  const [newItem, setNewItem] = useState("");

  const toggleItem = (id) => setItems(items.map(i => i.id === id ? { ...i, checked: !i.checked } : i));
  const deleteItem = (id) => setItems(items.filter(i => i.id !== id));
  const addItem = () => {
    if (!newItem) return;
    setItems([...items, { id: Date.now(), text: newItem, category: '追加', checked: false }]);
    setNewItem("");
  };

  const progress = Math.round((items.filter(i => i.checked).length / items.length) * 100) || 0;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <Card className="bg-slate-800 text-white border-none">
        <div className="flex justify-between items-end mb-2">
          <h2 className="font-bold">持ち物チェック</h2>
          <span className="text-xl font-bold">{progress}%</span>
        </div>
        <div className="w-full bg-slate-600 rounded-full h-2">
          <div className="bg-green-400 h-2 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
        </div>
      </Card>

      <Card>
        <div className="flex gap-2 mb-4">
          <input 
            type="text" 
            value={newItem} 
            onChange={(e) => setNewItem(e.target.value)}
            placeholder="アイテムを追加..."
            className="flex-1 p-2 border border-slate-300 rounded-lg text-sm"
          />
          <button onClick={addItem} className="bg-slate-800 text-white p-2 rounded-lg"><Plus size={20}/></button>
        </div>

        <div className="space-y-2 max-h-[400px] overflow-y-auto">
          {items.map(item => (
            <div key={item.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg group">
              <button 
                onClick={() => toggleItem(item.id)}
                className={`w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 transition-colors ${item.checked ? 'bg-green-500 border-green-500' : 'bg-white border-slate-300'}`}
              >
                {item.checked && <CheckSquare size={12} className="text-white" />}
              </button>
              <span className={`flex-1 text-sm ${item.checked ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                {item.text}
              </span>
              <span className="text-[10px] text-slate-400 bg-white px-2 py-1 rounded border border-slate-100">
                {item.category}
              </span>
              <button onClick={() => deleteItem(item.id)} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

// 3. Logistics Tab
const LogisticsTab = ({ country, departureDate, university }) => {
  const openFlightSearch = () => {
    if (!country) return;
    const dest = country.cca2;
    const dateQuery = departureDate ? departureDate.slice(2).replace(/-/g, '') : '';
    // ディープリンク生成 (Skyscanner)
    const url = `https://www.skyscanner.jp/transport/flights/jp/${dest}/${departureDate ? departureDate.slice(2,4)+departureDate.slice(5,7)+departureDate.slice(8,10) : ''}`;
    window.open(url, '_blank');
  };

  const openHousingSearch = (queryType) => {
    const target = university || (country ? country.name.common : "");
    if (!target) return;
    const q = encodeURIComponent(`${target} ${queryType}`);
    window.open(`https://www.google.com/search?q=${q}`, '_blank');
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <Card>
        <SectionHeader title="航空券予約" subtitle="Skyscannerでリアルタイム検索" />
        <div className="bg-sky-50 p-4 rounded-xl border border-sky-100">
          <div className="flex items-center gap-2 mb-2">
            <Plane className="text-sky-700" size={20} />
            <span className="font-bold text-sky-900">Tokyo → {country ? country.name.common : "..."}</span>
          </div>
          <p className="text-xs text-sky-700 mb-4">
            {departureDate ? `出発予定: ${departureDate} の最安値を検索` : "日付未定の最安値を検索"}
          </p>
          <button onClick={openFlightSearch} className="w-full bg-sky-600 text-white font-bold py-3 rounded-lg hover:bg-sky-700 flex items-center justify-center gap-2 shadow-sm">
            価格比較・予約へ進む <ExternalLink size={16} />
          </button>
        </div>
      </Card>

      <Card>
        <SectionHeader title="住居探し" subtitle="大学寮がない場合のおすすめ検索" />
        <div className="space-y-3">
          <button onClick={() => openHousingSearch("student accommodation")} className="w-full p-4 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 text-left flex justify-between group">
            <div>
              <span className="block font-bold text-slate-700 group-hover:text-indigo-600">現地の学生物件検索</span>
              <span className="text-xs text-slate-500">Student Housing, Dormitory</span>
            </div>
            <ChevronRight className="text-slate-300" />
          </button>
          <button onClick={() => openHousingSearch("シェアハウス 日本人")} className="w-full p-4 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 text-left flex justify-between group">
             <div>
              <span className="block font-bold text-slate-700 group-hover:text-indigo-600">日本人向け物件検索</span>
              <span className="text-xs text-slate-500">初めての留学におすすめ</span>
            </div>
            <ChevronRight className="text-slate-300" />
          </button>
        </div>
      </Card>
    </div>
  );
};

// 4. Money Tab
const MoneyTab = ({ country }) => {
  const [rate, setRate] = useState(null);
  
  const currencyCode = useMemo(() => {
    if (!country || !country.currencies) return 'USD';
    return Object.keys(country.currencies)[0];
  }, [country]);

  useEffect(() => {
    fetch(`https://api.exchangerate-api.com/v4/latest/${currencyCode}`)
      .then(res => res.json())
      .then(data => setRate(data.rates.JPY))
      .catch(() => setRate(null));
  }, [currencyCode]);

  // 概算費用 (デモ用固定値)
  const costs = { tuition: 1500000, living: 150000, flight: 200000 };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <Card className="bg-indigo-900 text-white border-none">
        <p className="text-indigo-300 text-xs font-bold mb-1">REAL-TIME RATE</p>
        <div className="flex items-baseline gap-3">
          <span className="text-4xl font-bold">¥ {rate ? rate.toFixed(2) : '---'}</span>
          <span className="text-sm opacity-70">/ 1 {currencyCode}</span>
        </div>
      </Card>

      <Card>
        <SectionHeader title="留学費用シミュレーション" subtitle="1年間 (2セメスター) の概算" />
        <div className="space-y-3 text-sm">
          <div className="flex justify-between p-3 bg-slate-50 rounded">
            <span className="text-slate-600">生活費 (12ヶ月)</span>
            <span className="font-bold">¥ {(costs.living * 12).toLocaleString()}</span>
          </div>
          <div className="flex justify-between p-3 bg-slate-50 rounded">
            <span className="text-slate-600">航空券 (往復)</span>
            <span className="font-bold">¥ {costs.flight.toLocaleString()}</span>
          </div>
          <div className="border-t pt-3 flex justify-between text-indigo-700 font-bold text-base">
            <span>合計見積もり</span>
            <span>¥ {((costs.living * 12) + costs.flight + costs.tuition).toLocaleString()}</span>
          </div>
        </div>
      </Card>
    </div>
  );
};

// 5. Settings Tab
const SettingsTab = ({ departureDate, setDepartureDate, country, setCountry, university, setUniversity, hasAcceptance, setHasAcceptance }) => {
  const [allCountries, setAllCountries] = useState([]);
  const [uniSearch, setUniSearch] = useState("");
  const [candidates, setCandidates] = useState([]);

  useEffect(() => {
    fetch('https://restcountries.com/v3.1/all?fields=name,cca2,currencies,flag')
      .then(res => res.json())
      .then(data => setAllCountries(data.sort((a,b) => a.name.common.localeCompare(b.name.common))));
  }, []);

  const searchUni = async () => {
    if(!uniSearch) return;
    const res = await fetch(`https://ja.wikipedia.org/w/api.php?action=opensearch&search=${uniSearch}&limit=5&origin=*&format=json`);
    const data = await res.json();
    setCandidates(data[1]);
  };

  const openExpSearch = () => {
    if(!university) return;
    window.open(`https://www.google.com/search?q=${encodeURIComponent(university + " 留学 体験談 日本人")}`, '_blank');
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <Card>
        <SectionHeader title="留学基本設定" />
        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-500 block mb-1">出発日</label>
            <input type="date" value={departureDate} onChange={e => setDepartureDate(e.target.value)} className="w-full p-2 border rounded" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 block mb-1">国選択 (196カ国)</label>
            <select className="w-full p-2 border rounded" value={country?.cca2 || ""} onChange={e => setCountry(allCountries.find(c => c.cca2 === e.target.value))}>
              <option value="">国を選択...</option>
              {allCountries.map(c => <option key={c.cca2} value={c.cca2}>{c.flag} {c.name.common}</option>)}
            </select>
          </div>
          <label className="flex items-center gap-2 pt-2 cursor-pointer">
            <input type="checkbox" checked={hasAcceptance} onChange={e => setHasAcceptance(e.target.checked)} className="w-4 h-4 text-indigo-600" />
            <span className="text-sm font-bold text-slate-700">受入許可証 (CoE) 受領済み</span>
          </label>
        </div>
      </Card>

      <Card className={!country ? "opacity-50 pointer-events-none" : ""}>
        <SectionHeader title="My学校設定" subtitle="大学名で検索して登録" />
        <div className="flex gap-2 mb-2">
          <input type="text" placeholder="例: University of Leeds" value={uniSearch} onChange={e => setUniSearch(e.target.value)} className="flex-1 p-2 border rounded text-sm"/>
          <button onClick={searchUni} className="bg-indigo-600 text-white p-2 rounded"><Search size={18}/></button>
        </div>
        {candidates.length > 0 && (
          <div className="bg-slate-50 p-2 rounded mb-4">
            {candidates.map(c => (
              <button key={c} onClick={() => {setUniversity(c); setCandidates([]); setUniSearch("");}} className="block w-full text-left text-sm py-1 px-2 hover:bg-indigo-100 rounded text-slate-700">{c}</button>
            ))}
          </div>
        )}
        {university && (
          <div className="bg-green-50 p-3 rounded border border-green-200 mt-2">
            <div className="flex justify-between items-start">
               <h4 className="font-bold text-green-900 flex items-center gap-2"><BookOpen size={16}/> {university}</h4>
               <button onClick={() => setUniversity(null)}><X size={16} className="text-green-400 hover:text-green-600"/></button>
            </div>
            <button onClick={openExpSearch} className="mt-3 w-full py-2 bg-white border border-green-300 text-green-700 text-xs font-bold rounded flex justify-center items-center gap-2 hover:bg-green-50">
              体験談を検索 (Google) <ExternalLink size={12}/>
            </button>
          </div>
        )}
      </Card>
    </div>
  );
};

// --- MAIN APP ---

export default function StudyGoApp() {
  const [activeTab, setActiveTab] = useState('home');
  const [country, setCountry] = useState(null);
  const [university, setUniversity] = useState(null);
  const [departureDate, setDepartureDate] = useState("");
  const [hasAcceptance, setHasAcceptance] = useState(false);
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    setTasks(generateTasks(departureDate, hasAcceptance));
  }, [departureDate, hasAcceptance]);

  const toggleTask = (id) => setTasks(ts => ts.map(t => t.id === id ? { ...t, done: !t.done } : t));

  const NavItem = ({ id, icon: Icon, label }) => (
    <button onClick={() => setActiveTab(id)} className={`flex-1 flex flex-col items-center gap-1 p-2 transition-colors ${activeTab === id ? 'text-indigo-600' : 'text-slate-400'}`}>
      <Icon size={24} strokeWidth={activeTab === id ? 2.5 : 2} />
      <span className="text-[10px] font-bold">{label}</span>
    </button>
  );

  return (
    <div className="h-screen bg-slate-100 flex justify-center overflow-hidden font-sans">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-slate-100 px-6 py-4 flex justify-between items-center z-10">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1 rounded-lg"><Plane className="text-white transform -rotate-45" size={18} /></div>
            <h1 className="text-lg font-extrabold text-slate-800">StudyGo</h1>
          </div>
          {country && <span className="text-2xl">{country.flag}</span>}
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto bg-slate-50 p-4">
          {activeTab === 'home' && <Dashboard departureDate={departureDate} tasks={tasks} toggleTask={toggleTask} />}
          {activeTab === 'money' && <MoneyTab country={country} />}
          {activeTab === 'packing' && <PackingTab />}
          {activeTab === 'logistics' && <LogisticsTab country={country} departureDate={departureDate} university={university} />}
          {activeTab === 'settings' && <SettingsTab departureDate={departureDate} setDepartureDate={setDepartureDate} country={country} setCountry={setCountry} university={university} setUniversity={setUniversity} hasAcceptance={hasAcceptance} setHasAcceptance={setHasAcceptance} />}
        </main>

        {/* Navigation */}
        <nav className="bg-white border-t border-slate-200 pt-2 pb-safe px-2 flex justify-between z-20">
          <NavItem id="home" icon={CalendarIcon} label="Home" />
          <NavItem id="money" icon={DollarSign} label="Money" />
          <NavItem id="packing" icon={Briefcase} label="Pack" />
          <NavItem id="logistics" icon={Plane} label="Go" />
          <NavItem id="settings" icon={Menu} label="Set" />
        </nav>
      </div>
    </div>
  );
}