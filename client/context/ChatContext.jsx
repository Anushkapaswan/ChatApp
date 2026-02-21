import {createContext, useContext, useEffect, useState} from "react";
import { AuthContext } from "./AuthContext";
import toast from "react-hot-toast";

export const ChatContext= createContext();
 
export const ChatProvider=({children})=>{
    const [messages,setMessages]=useState([]);
    const [users,setUsers]=useState([]);
    const [selectedUser,setSelectedUser]=useState(null);
    const [unseenMessages,setUnseenMessages]=useState({});
    const {socket,axios}=useContext(AuthContext);

    // function to all user for sidebar
     const getUsers=async()=>{
        try{
          const {data}= await axios.get("/api/messages/users");
          if(data.success){
            setUsers(data.users)
            setUnseenMessages(data.unseenMessages);
          }
        }catch(error){
              toast.error(error.message);
        }
     }
    
// function to get mesaages fir sekected user
const getMessages=async(userId)=>{
    try{
        const {data} = await axios.get(`/api/messages/${userId}`);
        if(data.success){
            setMessages(data.messages);
        }
    }catch(error){
          toast.error(error.message); 
    }
}

// function to send message to selected user
const sendMessage=async(messageDta)=>{
      try{
        const {data}=await axios.post(`/api/messages/send/${selectedUser._id}`,messageDta);
        if(data.success){
            setMessages((prevMessages)=>[...prevMessages,data.newMessages])
        }
      }catch(error){
        toast.error(error.message)
      }

}

// function to subscribe to messages for selected user 
const subscribeToMessages=async()=>{
       if(!socket) return ;
       socket.on("newMessage", (newMessages)=>{
        if(selectedUser && newMessages.senderId === selectedUser._id){
            newMessages.seen=true;
            setMessages((prevMessages)=>[...prevMessages,newMessages]);
            axios.put(`/api/messages/mark/${newMessages._id}`);
        }else{
            setUnseenMessages((prevUnseenMessages)=>({
            ...prevUnseenMessages,
            [newMessages.senderId]:
            prevUnseenMessages[newMessages.senderId]
            ? prevUnseenMessages[newMessages.senderId] +1 
            : 1
            }))
        }
       })
}
 
// funtion to unsubscribe from messages
const unsubscribeFromMessages=()=>{
    if(socket) socket.off("newMessage");
}

useEffect(()=>{
     subscribeToMessages();
     return ()=> unsubscribeFromMessages();
},[socket,selectedUser])

    const value={
          messages,
          users,
          selectedUser,
          getUsers,
          getMessages,
          sendMessage,
          setMessages,
          setSelectedUser,
          unseenMessages,
          setUnseenMessages
    
    }

    return (
        <ChatContext.Provider value={value}>
            {children}
        </ChatContext.Provider>
    )
}