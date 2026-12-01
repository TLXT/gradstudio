import { Link, Route, Routes } from 'react-router-dom';

function Home() {
  return <h1>GradStudio PA3</h1>;
}

function NotFound() {
  return (
    <>
      <h1>Không tìm thấy trang</h1>
      <Link to="/">Về trang chủ</Link>
    </>
  );
}

export default function App() {
  return (
    <main>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </main>
  );
}
