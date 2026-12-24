import { useSearchParams } from 'react-router-dom';

export function useListFilters(statuses) {
  const [params, setParams] = useSearchParams();
  const requestedStatus = params.get('status') ?? '';
  const status = Object.hasOwn(statuses, requestedStatus) ? requestedStatus : '';
  function setFilter(name, value) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (value) next.set(name, value);
        else next.delete(name);
        return next;
      },
      { preventScrollReset: true },
    );
  }
  return { status, params, setFilter };
}

function searchKey(text) {
  return text.trim().toLocaleLowerCase('vi').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd');
}

export function matchesSearch(query, ...values) {
  const key = searchKey(query);
  return !key || values.some((value) => value && searchKey(value).includes(key));
}
