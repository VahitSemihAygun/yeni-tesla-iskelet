import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
import './index.css'
import { DocumentPage } from './routes/DocumentPage'
import { HomePage } from './routes/HomePage'

const router = createBrowserRouter([
  { path: '/', element: <HomePage /> },
  { path: '/documents/:documentId', element: <DocumentPage /> },
  { path: '*', element: <HomePage /> },
])

/** Backend olmadığı sürece istekleri MSW tarayıcıda karşılar. */
async function enableMocking() {
  if (import.meta.env.VITE_USE_MOCKS !== 'true') return
  const { worker } = await import('./mocks/browser')
  await worker.start({ onUnhandledFrame: 'bypass' })
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  )
})
