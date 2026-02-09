import { useEffect, useState } from "react";
import { socket } from "./socket";

export default function App() {
  const [username, setUsername] = useState("");
  const [room, setRoom] = useState("");
  const [joined, setJoined] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    socket.on("message", (data) => {
      setMessages((prev) => [...prev, data]);
    });

    return () => {
      socket.off("message");
    };
  }, []);

  const joinRoom = () => {
    if (!username || !room) return;

    socket.connect();
    socket.emit("joinRoom", room);

    setJoined(true);
  };

  const sendMessage = () => {
    if (!message) return;

    const msgData = {
      user: username,
      text: message,
      room,
      time: new Date().toLocaleTimeString(),
    };

    socket.emit("message", msgData);
    setMessages((prev) => [...prev, msgData]); // optimistic UI
    setMessage("");
  };

  if (!joined) {
    return (
      <div style={styles.container}>
        <h2>Join Chat</h2>
        <input
          placeholder="Username"
          onChange={(e) => setUsername(e.target.value)}
        />
        <input placeholder="Room" onChange={(e) => setRoom(e.target.value)} />
        <button onClick={joinRoom}>Join</button>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h2>Room: {room}</h2>

      <div style={styles.chatBox}>
        {messages.map((msg, i) => (
          <div key={i}>
            <strong>{msg.user}</strong>: {msg.text}
            <span style={styles.time}> {msg.time}</span>
          </div>
        ))}
      </div>

      <div style={styles.inputBox}>
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Type a message..."
        />
        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: 400,
    margin: "40px auto",
    textAlign: "center",
    fontFamily: "Arial",
  },
  chatBox: {
    border: "1px solid #ccc",
    height: 300,
    overflowY: "auto",
    padding: 10,
    marginBottom: 10,
  },
  inputBox: {
    display: "flex",
    gap: 5,
  },
  time: {
    fontSize: 10,
    color: "#888",
    marginLeft: 5,
  },
};
