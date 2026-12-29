import { storeNotice, subscribeStore } from '../../services/browserStore';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import { X } from 'lucide-react';

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const warning = useSyncExternalStore(subscribeStore, storeNotice, storeNotice);
  const drawer = useRef<HTMLDialogElement>(null);
  const { pathname, search } = useLocation();
  useEffect(() => {
    drawer.current?.close();
    if (!search.includes('lesson=')) window.scrollTo({ top: 0 });
  }, [pathname, search]);
  return (
    <div className="min-h-screen bg-bg-primary">
      <a
        href="#study-content"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('study-content')?.focus();
        }}
      >
        跳到正文
      </a>
      <div className="hidden md:block">
        <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((v) => !v)} />
      </div>
      <dialog
        ref={drawer}
        className="menu-dialog"
        aria-label="学习导航"
        onClick={(e) => {
          if (e.target === drawer.current) drawer.current?.close();
        }}
      >
        <Sidebar collapsed={false} onToggle={() => drawer.current?.close()} mobile />
        <button className="close-menu" aria-label="关闭导航" onClick={() => drawer.current?.close()}>
          <X size={20} />
        </button>
      </dialog>
      <div className={collapsed ? 'md:ml-[72px]' : 'md:ml-[220px]'}>
        <Header openMenu={() => drawer.current?.showModal()} />
        <main
          tabIndex={-1}
          id="study-content"
          className="mx-auto max-w-[1240px] p-3 sm:p-6 lg:p-8 outline-none"
        >
          {warning && (
            <p role="alert" className="rounded-xl border border-warning/40 p-4 mb-5 text-warning leading-6">
              {warning}{' '}
              <Link className="underline" to="/data">
                数据管理
              </Link>
            </p>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
