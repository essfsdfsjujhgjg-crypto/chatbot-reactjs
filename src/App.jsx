import React, { useEffect, useState } from "react";
import ChatbotIcon from "./components/ChatbotIcon";
import ChatForm from "./components/Chatform";
import ChatMessage from "./components/ChatMessage";
import { useRef } from "react";
import { companyInfo } from "./companyinfo";

const App = () => {
    const [chatHistory, setChatHistory] = useState([
      {
         hideInChat: true,
         role: "model",
         text: companyInfo
    }]);
    const [showChatbot, setShowChatbot] = useState(false);
    const chatBodyRef = useRef();

    const generateBotResponse = async (history) => {
       const updateHistory = (text, isError = false) => {
         setChatHistory(prev => [...prev.filter(msg => msg.text !== "Thinking..."), {role:"model", text, isError}]);
       }      
      
      history = history.map(({role,text}) => ({role,parts: [{text}]}))

        const requestOptions = {
          method: "POST",
          headers: {"Content-Type": "application/json"},
          body: JSON.stringify({contents: history})
        }

        try{
            const response = await fetch(import.meta.env.VITE_API_URL, requestOptions );
            const data = await response.json();
            if(!response.ok) throw new Error(data.error.message || "Something went wrong!");

            const apiResponseText = data.candidates[0].content.parts[0].text.replace(/\*\*(.*?)\*\*/g, "$1").trim();
            updateHistory(apiResponseText);
            }catch(error){
              updateHistory(error.message, true);
            }
    };

    useEffect(() => {
         chatBodyRef.current.scrollTo({top: chatBodyRef.current.scrollHeight, behavior: "smooth"});
    },[chatHistory]);

  return(
    <div className={`container ${showChatbot ? "show-chatbot" : ""}`}>
      <button onClick={() => setShowChatbot(prev => !prev)}id="chatbot-toggle">
        <span className="material-icons-outlined">mode_comment</span>
        <span className="material-icons-outlined">close</span>
      </button>
    <div className="chatbot-popup">

      {/*Chat-bot header*/}
      <div className="chat-header">
       <div className="header-info">
           <ChatbotIcon />
          <h2 className="logo-text">Chatbot</h2>
         </div>
          <button onClick={() => setShowChatbot(prev => !prev)}><span className="material-icons-outlined">keyboard_arrow_down</span></button>
      </div>
      {/*Chat-bot body */}
      <div ref={chatBodyRef} className="chat-body">
          <div className="message bot-message">
            <ChatbotIcon />
            <p className="message-text">
              Hey there 👋<br /> How can I help you today?
            </p>
          </div>

            {/*Renders the chat history dynamically*/}
            {chatHistory.map((chat,index) =>(
              <ChatMessage key={index} chat={chat}/>
            ))}

        
          </div>
       
           {/*Chat-bot footer */}
        <div className="chat-footer">
             <ChatForm chatHistory={chatHistory}  setChatHistory={setChatHistory} generateBotResponse={generateBotResponse}/>
        </div>

       </div>
      </div>
   
  )
}

export default App;