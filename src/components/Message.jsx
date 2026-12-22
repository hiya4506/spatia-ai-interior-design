export default function Message({ msg }) {
  return <div id="msg" role="status" className={msg ? msg.kind : ''}>{msg ? msg.text : ''}</div>;
}
