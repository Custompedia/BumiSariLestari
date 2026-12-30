import { Suspense, useEffect } from 'react'
import { lazyPage } from './lib/lazy'
import { Navigate, Route, Routes } from 'react-router'
import { Loader } from '@cloudflare/kumo'
import { PAGE_KEYS } from '../../cms/pages'
import { pageRoute } from './lib/labels'
import { useSession } from './lib/session'
import { Login } from './pages/Login'
import { Shell } from './layout/Shell'
import { Overview } from './pages/Overview'
import { ContentList } from './pages/ContentList'

const pages = {
  productEditor: () => import('./pages/ProductEditor'),
  pageEditor: () => import('./pages/PageEditor'),
  pagesIndex: () => import('./pages/PagesIndex'),
  media: () => import('./pages/Media'),
  users: () => import('./pages/Users'),
  profile: () => import('./pages/Profile'),
}
const ProductEditor = lazyPage(pages.productEditor)
const PageEditor = lazyPage(pages.pageEditor)
const PagesIndex = lazyPage(pages.pagesIndex)
const Media = lazyPage(pages.media)
const Users = lazyPage(pages.users)
const Profile = lazyPage(pages.profile)

/** Once signed in, fetch the other pages while the browser has nothing else to do, so opening them is instant. */
function usePrefetchPages(on: boolean) {
  useEffect(() => {
    if (!on) return
    const run = () => Object.values(pages).forEach((load) => void load().catch(() => {}))
    const idle = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 1))
    const id = setTimeout(() => idle(run, { timeout: 4000 }), 800)
    return () => clearTimeout(id)
  }, [on])
}

export function App() {
  const { user } = useSession()
  usePrefetchPages(!!user)
  if (user === undefined) return <Splash />
  if (user === null) return <Login />
  return (
    <Shell>
      <Suspense fallback={<Splash inline />}>
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/products" element={<ContentList key="product" kind="product" />} />
          <Route path="/products/:id" element={<ProductEditor />} />
          <Route path="/pages" element={<PagesIndex />} />
          {PAGE_KEYS.map((key) => (
            <Route key={key} path={`${pageRoute(key)}/:section?`} element={<PageEditor key={key} pageKey={key} />} />
          ))}
          <Route path="/media" element={<Media />} />
          <Route path="/users" element={user.role === 'admin' ? <Users /> : <Navigate to="/" replace />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </Shell>
  )
}

function Splash({ inline }: { inline?: boolean }) {
  return (
    <div className={`grid place-items-center ${inline ? 'py-32' : 'h-full'}`}>
      <Loader size="lg" />
    </div>
  )
}
