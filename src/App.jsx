import React, { useState, useEffect } from 'react';
import { vendingMachineApi } from './services/api';

// Dữ liệu mặc định khi DB không khả dụng
const FALLBACK_PRODUCTS = [
  { id: 1, name: "Nước khoáng Lavie", price: 10000, inventory: { quantity: 5 }, image_url: "https://images.unsplash.com/photo-1622467827417-bbe2237067a9?w=500" },
  { id: 2, name: "Coca Cola Zero",    price: 15000, inventory: { quantity: 2 }, image_url: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=500" },
  { id: 3, name: "Trà xanh Không Độ", price: 12000, inventory: { quantity: 4 }, image_url: "https://images.unsplash.com/photo-1603191659230-ddc8e0640b37?w=500" },
  { id: 4, name: "Sữa dâu Kun",       price: 8000,  inventory: { quantity: 3 }, image_url: "https://images.unsplash.com/photo-1563227812-0ea4c22e6cc8?w=500" }
];

// Các mệnh giá tờ tiền Việt Nam (polymer) – mỗi phần tử bao gồm màu tương ứng tờ tiền thật
const DENOMINATIONS = [
  { value: 1000,   short: '1K',   label: '1.000 đ',   bg: 'bg-slate-600  hover:bg-slate-500',   border: 'border-slate-500',  text: 'text-slate-200'  },
  { value: 2000,   short: '2K',   label: '2.000 đ',   bg: 'bg-zinc-600   hover:bg-zinc-500',    border: 'border-zinc-500',   text: 'text-zinc-100'   },
  { value: 5000,   short: '5K',   label: '5.000 đ',   bg: 'bg-cyan-800   hover:bg-cyan-700',    border: 'border-cyan-600',   text: 'text-cyan-100'   },
  { value: 10000,  short: '10K',  label: '10.000 đ',  bg: 'bg-orange-800 hover:bg-orange-700',  border: 'border-orange-600', text: 'text-orange-100' },
  { value: 20000,  short: '20K',  label: '20.000 đ',  bg: 'bg-blue-800   hover:bg-blue-700',    border: 'border-blue-600',   text: 'text-blue-100'   },
  { value: 50000,  short: '50K',  label: '50.000 đ',  bg: 'bg-rose-800   hover:bg-rose-700',    border: 'border-rose-600',   text: 'text-rose-100'   },
  { value: 100000, short: '100K', label: '100.000 đ', bg: 'bg-green-800  hover:bg-green-700',   border: 'border-green-600',  text: 'text-green-100'  },
  { value: 200000, short: '200K', label: '200.000 đ', bg: 'bg-red-800    hover:bg-red-700',     border: 'border-red-600',    text: 'text-red-100'    },
  { value: 500000, short: '500K', label: '500.000 đ', bg: 'bg-indigo-800 hover:bg-indigo-700',  border: 'border-indigo-600', text: 'text-indigo-100' },
];

function App() {
  const [products, setProducts] = useState([]);

  const [machine, setMachine] = useState({
    current_state: 'NoMoneyState',
    current_balance: 0,
    count: 0
  });

  const [lcdMessage, setLcdMessage] = useState('XIN CHÀO! VUI LÒNG NẠP TIỀN ĐỂ MUA NƯỚC.');
  const [isError, setIsError] = useState(false);
  const [consoleLog, setConsoleLog] = useState('Hệ thống sẵn sàng kết nối.');

  // [BUG-14 FIX] Thêm isLoading state để chặn spam click
  const [isLoading, setIsLoading] = useState(false);

  // [BUG-12 FIX] Tách thành 2 hàm riêng biệt:
  // - syncProducts: Chỉ gọi khi cần tải lại danh sách sản phẩm (mua hàng)
  // - syncMachineStatus: Gọi sau mỗi action để cập nhật trạng thái máy
  const syncProducts = async () => {
    try {
      const productData = await vendingMachineApi.getProducts();
      if (productData && productData.length > 0) {
        setProducts(productData);
      } else {
        setProducts(FALLBACK_PRODUCTS);
        setConsoleLog('💡 Kết nối hoàn hảo nhưng dữ liệu bảng trống. Đang nạp sản phẩm mô phỏng.');
      }
    } catch (error) {
      console.error('Lỗi kết nối tải sản phẩm:', error);
      setProducts(FALLBACK_PRODUCTS);
      setConsoleLog('⚠️ Hệ thống kích hoạt chế độ cứu hộ giao diện do lỗi đồng bộ GORM.');
    }
  };

  const syncMachineStatus = async () => {
    try {
      const statusData = await vendingMachineApi.getMachineStatus();
      if (statusData) setMachine(statusData);
    } catch (error) {
      console.error('Lỗi tải trạng thái máy:', error);
    }
  };

  // Tải cả 2 khi khởi động
  useEffect(() => {
    syncProducts();
    syncMachineStatus();
  }, []);

  // amount: mệnh giá được chọn từ bảng DENOMINATIONS
  const handleInsertMoney = async (amount) => {
    if (isLoading) return; // Chặn spam click
    setIsLoading(true);
    try {
      setIsError(false);
      const data = await vendingMachineApi.insertMoney(amount);
      // Phản ánh đúng status từ backend (error hoặc success)
      setIsError(data.status === 'error');
      setLcdMessage(data.message || `NẠP ${amount.toLocaleString('vi-VN')} VNĐ THÀNH CÔNG!`);
      setConsoleLog(`Action: insertMoney(${amount.toLocaleString('vi-VN')} đ) -> State: ${data.current_state} | Balance: ${data.current_balance.toLocaleString('vi-VN')} đ`);
      // Chỉ sync status, KHÔNG cần tải lại danh sách sản phẩm
      await syncMachineStatus();
    } catch (error) {
      setIsError(true);
      // Đọc message thật từ axios error.response (backend trả HTTP 4xx)
      const msg = error.response?.data?.message;
      setLcdMessage(msg || 'LỖI: HỆ THỐNG TỪ CHỐI NHẬN TIỀN!');
      setConsoleLog(`Action: insertMoney(${amount.toLocaleString('vi-VN')} đ) -> LỖI: ${msg || error.message}`);
      await syncMachineStatus();
    } finally {
      setIsLoading(false);
    }
  };

  const handleEjectMoney = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      setIsError(false);
      const data = await vendingMachineApi.ejectMoney();
      // [BUG-07 FIX] Phản ánh đúng status từ backend
      setIsError(data.status === 'error');
      setLcdMessage(data.message || 'ĐÃ HOÀN TRẢ TIỀN THỪA.');
      setConsoleLog(`Action: ejectMoney() -> State: ${data.current_state}`);
      // [BUG-12 FIX] Chỉ sync status, không cần tải lại sản phẩm
      await syncMachineStatus();
    } catch (error) {
      setIsError(true);
      const msg = error.response?.data?.message;
      setLcdMessage(msg || 'LỖI: THAO TÁC HỦY KHÔNG HỢP LỆ!');
      setConsoleLog(`Action: ejectMoney() -> LỖI: ${msg || error.message}`);
      await syncMachineStatus();
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectProduct = async (id, name) => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      setIsError(false);
      const data = await vendingMachineApi.selectProduct(id);

      if (data.status === 'error') {
        // Trường hợp lỗi nghiệp vụ (số dư không đủ, hết hàng...)
        setIsError(true);
        setLcdMessage(data.message);
        setConsoleLog(`Action: selectProduct(id=${id}) -> LỖI: ${data.message}`);
        await syncMachineStatus();
      } else {
        // ✅ Mua thành công!
        // Backend đã chạy qua SoldState → Dispense → NoMoneyState trong 1 lần gọi API
        // Nên ta tạm thời hiển thị SoldState trên UI để demo đầy đủ vòng chuyển trạng thái
        setMachine(prev => ({ ...prev, current_state: 'SoldState' }));
        setLcdMessage('⚙️ Đang tiến hành xuất hàng... (SoldState đang thực thi)');
        setConsoleLog(`Action: selectProduct(id=${id}) -> SoldState [Dispense đang chạy...]`);

        // Dừng 1.5 giây để người dùng quan sát SoldState ACTIVE trong sơ đồ
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Sau đó cập nhật state thật (NoMoneyState hoặc SoldOutState)
        setIsError(false);
        setLcdMessage(data.message || `ĐÃ XUẤT HÀNG: ${name.toUpperCase()}`);
        setConsoleLog(`Action: selectProduct(id=${id}) -> Hoàn tất! Kho còn: ${data.count} chiếc`);
        // Sync cả hai vì số lượng sản phẩm đã thay đổi trong DB
        await syncProducts();
        await syncMachineStatus();
      }
    } catch (error) {
      setIsError(true);
      // Khi backend trả 400 (số dư không đủ, hết hàng...), axios throw exception
      // cần đọc message từ error.response.data để hiển thị đúng thông báo
      const msg = error.response?.data?.message;
      setLcdMessage(msg || 'LỖI: GIAO DỊCH THẤT BẠI!');
      setConsoleLog(`Action: selectProduct(id=${id}) -> LỖI: ${msg || error.message}`);
      // Vẫn cần sync lại trạng thái máy (máy vẫn ở HasMoneyState, số dư không thay đổi)

      await syncMachineStatus();
    } finally {
      setIsLoading(false);
    }
  };

  const isMachineEmpty = machine.count <= 0;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between antialiased">

      <header className="bg-slate-900/80 backdrop-blur border-b border-slate-800 py-5 px-6 shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-left">
            <span className="text-[10px] font-bold tracking-widest uppercase bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-full border border-emerald-500/20">
              BÀI TẬP GIỮA KỲ MÔN MẪU THIẾT KẾ PHẦN MỀM
            </span>
            <h1 className="text-2xl font-black text-white mt-1.5 uppercase tracking-tight">
              Hệ thống Xử lý Máy Bán Hàng Tự Động
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Ứng dụng cấu trúc mẫu thiết kế <span className="text-sky-400 font-semibold font-mono">State Pattern</span> (Behavioral Group)
            </p>
          </div>
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 text-xs text-slate-300 space-y-1 font-medium shadow-inner">
            <div><strong className="text-slate-400">GVHD:</strong> ThS. Nguyễn Trần Thi Văn</div>
            <div><strong className="text-slate-400">Nhóm thực hiện:</strong> Nhóm 02 (Khoa, Thiện, Quân)</div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 flex-grow">

        {/* Panel trái: Khay sản phẩm */}
        <section className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-5">
              <h2 className="text-md font-bold text-slate-200 flex items-center gap-2">
                <span className="text-emerald-500">📥</span> Khay Trưng Bày Đồ Uống (Real Database)
              </h2>
              <span className="text-[11px] bg-slate-950 px-2 py-1 rounded font-mono text-slate-400 border border-slate-800">
                Tổng sản phẩm trong kho máy: {machine.count} chiếc
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {products.length === 0 ? (
                <div className="col-span-2 py-12 text-center border-2 border-dashed border-slate-800 rounded-xl text-slate-500 text-sm">
                  Đang tải danh sách sản phẩm động từ Database...
                </div>
              ) : (
                products.map((prod) => {
                  const itemQuantity = prod.inventory?.quantity ?? 0;

                  // [BUG-11 FIX] Thêm điều kiện: disable nút khi chưa nạp tiền (NoMoneyState)
                  const isProdOut = itemQuantity <= 0
                    || isMachineEmpty
                    || machine.current_state === 'SoldOutState'
                    || machine.current_state === 'NoMoneyState';

                  return (
                    <div
                      key={prod.id}
                      className={`group border rounded-xl p-4 flex flex-col justify-between transition-all duration-300 ${
                        isProdOut
                          ? 'bg-slate-950/40 border-red-900/30 opacity-50 select-none'
                          : 'bg-slate-950 border-slate-800 hover:border-sky-500/40 hover:shadow-xl'
                      }`}
                    >
                      <div className="flex gap-4 items-start">
                        <img
                          src={prod.image_url || 'https://images.unsplash.com/photo-1548695607-9c73430ba065?w=200'}
                          alt={prod.name}
                          className="w-14 h-14 object-cover bg-slate-900 rounded-lg border border-slate-800 shadow-md flex-shrink-0"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'https://images.unsplash.com/photo-1548695607-9c73430ba065?w=200';
                          }}
                        />
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-bold text-slate-200 truncate">{prod.name}</h3>
                          <span className="text-xs font-mono text-emerald-400 font-semibold block mt-0.5">
                            {prod.price ? prod.price.toLocaleString('vi-VN') : 0} đ
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-900 flex items-center justify-between">
                        <span className={`text-[10px] px-2 py-0.5 rounded font-medium ${
                          isProdOut ? 'bg-red-500/10 text-red-400' : 'bg-slate-800 text-slate-400'
                        }`}>
                          {itemQuantity <= 0 || isMachineEmpty
                            ? 'Hết hàng (Sold Out)'
                            : machine.current_state === 'NoMoneyState'
                              ? 'Vui lòng nạp tiền'
                              : `Còn lại: ${itemQuantity} chai`}
                        </span>

                        {/* [BUG-11 FIX] Disable khi NoMoneyState, [BUG-14 FIX] Disable khi đang loading */}
                        <button
                          disabled={isProdOut || isLoading}
                          onClick={() => handleSelectProduct(prod.id, prod.name)}
                          className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-colors shadow-sm ${
                            isProdOut || isLoading
                              ? 'bg-slate-900 text-slate-700 cursor-not-allowed'
                              : 'bg-sky-600 hover:bg-sky-500 text-white'
                          }`}
                        >
                          {isLoading ? '⏳' : 'Chọn Mua'}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
          <div className="mt-6 p-3 bg-slate-950 rounded-xl border border-slate-800 text-slate-500 text-[11px] text-center italic">
            * Toàn bộ dữ liệu được liên kết và đồng bộ tự động thông qua cấu trúc thực thể ORM của GORM.
          </div>
        </section>

        {/* Panel phải: Điều khiển & Trạng thái */}
        <section className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4">
            <h2 className="text-md font-bold text-slate-200 flex items-center gap-2 border-b border-slate-800 pb-3">
              <span>🎛️</span> Bộ Phận Điều Khiển (Client Device)
            </h2>

            {/* Màn hình LCD */}
            <div className="bg-black rounded-xl p-4 border-2 border-slate-800 font-mono shadow-inner relative overflow-hidden">
              <span className="text-[9px] font-black tracking-widest text-emerald-500/40 uppercase block mb-1">
                Vending Machine Monitor
              </span>
              <p className={`text-xs font-bold leading-relaxed tracking-wide min-h-[32px] flex items-center ${
                isError ? 'text-red-400' : 'text-emerald-400'
              }`}>
                {isLoading ? '⏳ Đang xử lý yêu cầu...' : lcdMessage}
              </p>
              <div className="mt-3 pt-3 border-t border-slate-900 flex justify-between items-center text-xs">
                <span>Số dư nạp: <strong className="text-emerald-400 font-bold">{machine.current_balance ? machine.current_balance.toLocaleString('vi-VN') : 0} đ</strong></span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-900 text-sky-400 uppercase tracking-wider border border-slate-800">
                  {machine.current_state}
                </span>
              </div>
            </div>

            {/* ── Bảng chọn mệnh giá tờ tiền Việt Nam ── */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black tracking-widest text-slate-500 uppercase">💵 Chọn mệnh giá nạp vào máy</span>
                {isLoading && (
                  <span className="text-[9px] text-yellow-400 animate-pulse font-bold">⏳ Đang xử lý...</span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {DENOMINATIONS.map((denom) => (
                  <button
                    key={denom.value}
                    onClick={() => handleInsertMoney(denom.value)}
                    disabled={isLoading}
                    title={`Nạp ${denom.label}`}
                    className={`
                      relative flex flex-col items-center justify-center
                      py-2 px-1 rounded-lg border font-bold
                      transition-all duration-150 shadow-md
                      ${denom.bg} ${denom.border} ${denom.text}
                      ${isLoading ? 'opacity-40 cursor-not-allowed' : 'active:scale-95 hover:shadow-lg hover:-translate-y-0.5'}
                    `}
                  >
                    <span className="text-[13px] font-black leading-none">{denom.short}</span>
                    <span className="text-[8px] font-medium opacity-70 mt-0.5 leading-none">{denom.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* ── Nút Hủy / Trả tiền ── */}
            <button
              onClick={handleEjectMoney}
              disabled={isLoading}
              className={`w-full bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold py-2.5 px-4 rounded-xl text-xs uppercase tracking-wider shadow-md transition-all ${
                isLoading ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {isLoading ? '⏳ Đang xử lý...' : '↩️ Hủy giao dịch / Trả lại tiền (eject)'}
            </button>
          </div>

          {/* Sơ đồ trạng thái */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl flex-grow flex flex-col justify-between">
            <div>
              <h2 className="text-md font-bold text-slate-200 flex items-center gap-2 border-b border-slate-800 pb-3 mb-4">
                <span>📊</span> Sơ Đồ Trạng Thái (State Pattern Tracking)
              </h2>

              <div className="space-y-2">
                {[
                  { id: 'NoMoneyState',  name: 'NoMoneyState',  vi: 'Chờ Nhận Tiền',    desc: 'Máy trống, sẵn sàng nhận tiền từ khách hàng.' },
                  { id: 'HasMoneyState', name: 'HasMoneyState', vi: 'Đã Nhận Tiền',     desc: 'Đã nhận số dư, chờ chọn món hoặc bấm hủy hoàn tiền.' },
                  { id: 'SoldState',     name: 'SoldState',     vi: 'Đang Xuất Hàng',   desc: 'Xác nhận số dư hợp lệ, tiến hành đẩy nước ra khay.' },
                  { id: 'SoldOutState',  name: 'SoldOutState',  vi: 'Hết Hàng Toàn Bộ', desc: 'Kho bằng 0, chặn tất cả hành vi nạp tiền và mua hàng.' },
                ].map((st) => {
                  const isCurrent = machine.current_state === st.id;
                  return (
                    <div
                      key={st.id}
                      className={`p-3 rounded-xl border text-left transition-all duration-300 ${
                        isCurrent
                          ? 'border-emerald-500/40 text-emerald-400 bg-emerald-500/5 font-medium ring-1 ring-slate-700 shadow-md'
                          : 'border-slate-800/60 bg-slate-950/20 text-slate-500 opacity-40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold font-mono tracking-wide">{st.name} ({st.vi})</span>
                        {isCurrent && (
                          <span className="text-[9px] font-black tracking-widest px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 animate-pulse">
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1 font-normal leading-relaxed">{st.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 p-3 bg-black rounded-xl border border-slate-800 font-mono text-[10px] text-slate-400 shadow-inner">
              <span className="text-sky-500 font-bold">Terminal Log:</span> {consoleLog}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-slate-900/40 border-t border-slate-900 py-3 text-center text-[11px] text-slate-500 font-mono">
        &copy; 2026 - FIT HCM-UTE. All Rights Reserved.
      </footer>
    </div>
  );
}

export default App;