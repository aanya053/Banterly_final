import { FormControl } from "@chakra-ui/form-control";
import { Input } from "@chakra-ui/input";
import { Box, Text } from "@chakra-ui/layout";
import "./styles.css";
import { IconButton, Spinner, useToast } from "@chakra-ui/react";
import { getSender, getSenderFull } from "../config/ChatLogics";
import { useEffect, useState } from "react";
import axios from "axios";
import { ArrowBackIcon } from "@chakra-ui/icons";
import ProfileModal from "./miscellaneous/ProfileModal";
import ScrollableChat from "./ScrollableChat";
import Lottie from "react-lottie";
import animationData from "../animations/typing.json";
import io from "socket.io-client";
import UpdateGroupChatModal from "./miscellaneous/UpdateGroupChatModal";
import { ChatState } from "../Context/ChatProvider";

const ENDPOINT = "http://localhost:5000";
let socket, selectedChatCompare;

const SingleChat = ({ fetchAgain, setFetchAgain }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [newMessage, setNewMessage] = useState("");
  const [socketConnected, setSocketConnected] = useState(false);
  const [typing, setTyping] = useState(false);
  const [istyping, setIsTyping] = useState(false);

  const toast = useToast();

  const { selectedChat, setSelectedChat, user, notification, setNotification } =
    ChatState();

  // SOCKET SETUP
  useEffect(() => {
    if (!user) return;

    socket = io(ENDPOINT, { transports: ["websocket"] });

    socket.emit("setup", user);

    socket.on("connected", () => {
      setSocketConnected(true);
    });

    socket.on("typing", () => setIsTyping(true));
    socket.on("stop typing", () => setIsTyping(false));

    return () => socket.disconnect();
  }, [user]);

  // FETCH MESSAGES
  const fetchMessages = async () => {
    if (!selectedChat) return;

    try {
      setLoading(true);

      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      const { data } = await axios.get(
        `/api/message/${selectedChat._id}`,
        config
      );

      setMessages(data);
      socket.emit("join chat", selectedChat._id);
      setLoading(false);

    } catch {
      toast({
        title: "Error",
        description: "Failed to Load Messages",
        status: "error",
      });
    }
  };

  useEffect(() => {
    fetchMessages();
    selectedChatCompare = selectedChat;
  }, [selectedChat]);

  // RECEIVE MESSAGE
  useEffect(() => {
    const handler = (newMessageRecieved) => {
      if (
        !selectedChatCompare ||
        selectedChatCompare._id !== newMessageRecieved.chat._id
      ) {
        setNotification((prev) => [newMessageRecieved, ...prev]);
        setFetchAgain((prev) => !prev);
      } else {
        setMessages((prev) => [...prev, newMessageRecieved]);
      }
    };

    socket.on("message recieved", handler);
    return () => socket.off("message recieved", handler);
  }, []);

  // SEND MESSAGE
  const sendMessage = async (event) => {
    if (event.key === "Enter" && newMessage.trim()) {
      socket.emit("stop typing", selectedChat._id);

      const msg = newMessage;
      setNewMessage("");

      try {
        const config = {
          headers: {
            "Content-type": "application/json",
            Authorization: `Bearer ${user.token}`,
          },
        };

        const { data } = await axios.post(
          "/api/message",
          { content: msg, chatId: selectedChat._id },
          config
        );

        socket.emit("new message", data);
        setMessages((prev) => [...prev, data]);

      } catch {
        toast({
          title: "Error",
          description: "Failed to send message",
          status: "error",
        });
      }
    }
  };

  // TYPING HANDLER
  const typingHandler = (e) => {
    setNewMessage(e.target.value);

    if (!socketConnected) return;

    if (!typing) {
      setTyping(true);
      socket.emit("typing", selectedChat._id);
    }

    let lastTypingTime = new Date().getTime();

    setTimeout(() => {
      if (new Date().getTime() - lastTypingTime >= 3000 && typing) {
        socket.emit("stop typing", selectedChat._id);
        setTyping(false);
      }
    }, 3000);
  };

  return (
    <>
      {selectedChat ? (
        <>
          <Text
            fontSize="28px"
            px={3}
            py={2}
            display="flex"
            justifyContent="flex-start"
            alignItems="center"
          >
            <IconButton
              display={{ base: "flex", md: "none" }}
              icon={<ArrowBackIcon />}
              onClick={() => setSelectedChat("")}
            />

            {!selectedChat.isGroupChat ? (
              <>
                {getSender(user, selectedChat.users)}
                <ProfileModal user={getSenderFull(user, selectedChat.users)} />
              </>
            ) : (
              <>
                {selectedChat.chatName.toUpperCase()}
                <UpdateGroupChatModal
                  fetchMessages={fetchMessages}
                  fetchAgain={fetchAgain}
                  setFetchAgain={setFetchAgain}
                />
              </>
            )}
          </Text>

          <Box
            display="flex"
            flexDir="column"
            justifyContent="space-between"
            p={3}
            bg="#E8E8E8"
            h="100%"
            w="100%"
            flex="1"
            borderRadius="lg"
            overflow="hidden"
          >
            {loading ? (
  <Box
    display="flex"
    alignItems="center"
    justifyContent="flex-start"
    width="100%"
    p={2}
  >
    <Spinner size="sm" />
  </Box>
) : (
  <Box
    flex="1"
    overflowY="auto"
    display="flex"
    flexDirection="column"
    justifyContent="flex-end"
  >
    <ScrollableChat messages={messages} />
  </Box>
)}

            {/* ✅ FIXED TYPING (ONLY ONE, NO LAYOUT CHANGE) */}
            <Box mt={2}>
              {istyping && (
  <Box pl={2} mt={1}>
    <span>typing...</span>
  </Box>
)}

              <FormControl onKeyDown={sendMessage} mt={1}>
                <Input
                  value={newMessage}
                  onChange={typingHandler}
                  placeholder="Enter a message..."
                  bg="#E0E0E0"
                />
              </FormControl>
            </Box>
          </Box>
        </>
      ) : (
        <Box display="flex" justifyContent="center" h="100%">
          <Text fontSize="3xl">
            Click on a user to start chatting
          </Text>
        </Box>
      )}
    </>
  );
};

export default SingleChat;