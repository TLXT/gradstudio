export function BrandMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48">
      <circle cx="24" cy="24" r="22" />
      <path d="M10 20v16a5 5 0 0 0 5 5h18a5 5 0 0 0 5-5V20M10 24h6m16 0h6M7 13l17-7 17 7-17 7-17-7Zm8 4v5m18-5v5M15 22q9 5 18 0m8-9v12" />
      <circle cx="24" cy="31" r="7" />
      <path d="m21 25 7 1 3 6-4 5-7-1-3-6 4-5Z" />
    </svg>
  );
}
export function Icon({ name }) {
  return (
    <svg className="services-icon" aria-hidden="true" viewBox="0 0 24 24">
      {name === 'chat' ? (
        <>
          <path d="M21 11a8 8 0 0 1-8 8H6l-4 3 1-7a8 8 0 1 1 18-4Z" />
          <path d="M7 10h10m-10 4h6" />
        </>
      ) : name === 'camera' ? (
        <>
          <path d="M3 7h5l2-3h4l2 3h5v13H3Z" />
          <circle cx="12" cy="13" r="3.5" />
        </>
      ) : name === 'check' ? (
        <path d="m5 12 4 4L19 6" />
      ) : (
        <path d="M4 12h16m-6-6 6 6-6 6" />
      )}
    </svg>
  );
}
