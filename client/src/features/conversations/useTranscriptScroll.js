import { useLayoutEffect, useRef } from 'react';

export function useTranscriptScroll(conversationId, messages) {
  const history = useRef(null);
  const openedId = useRef(null);
  const followingLatest = useRef(true);
  const sent = useRef(null);

  useLayoutEffect(() => {
    const element = history.current;
    if (!element || !messages) return;

    const opened = openedId.current !== conversationId;
    const sentMessage = sent.current;
    const received =
      sentMessage?.conversationId === conversationId && messages.some((message) => message.id === sentMessage.id);

    if (opened || followingLatest.current || received) {
      element.scrollTop = element.scrollHeight;
      followingLatest.current = true;
    }
    if (received) sent.current = null;
    openedId.current = conversationId;
  }, [conversationId, messages]);

  function onScroll({ currentTarget: element }) {
    followingLatest.current = element.scrollHeight - element.clientHeight - element.scrollTop <= 2;
  }

  function revealSentMessage(id) {
    sent.current = { conversationId, id };
  }

  return { history, onScroll, revealSentMessage };
}
