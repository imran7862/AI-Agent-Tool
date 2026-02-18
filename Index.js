import { GoogleGenAI, Type } from '@google/genai';
import readlineSync from "readline-sync"
import 'dotenv/config'

// Configure the client
const ai = new GoogleGenAI({});

// Step 1 : Make Tools first one is cryptocurrancy tool and second is weatherinformation tool

// first Tool cryptocureency tool is
async function CryptoCurrency ({coin})
{

    const response= await fetch(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=inr&ids=${coin}`);
    const data = await response.json();
    return data;

}
// second Tool is weatherinformation tool 

async function WeatherInformation ({city})
{
    const response = await fetch(`http://api.weatherapi.com/v1/current.json?key=d6a3bcd7a43c4ed59c2155208252404&q=${city}`);
    const data = await response.json();
    return data;
}


// step 2 : we need to give this both two tools information to our LLM so LLM Can Understand what is the tool is doing and to provide information to LLM we need to follow certain method syntax's

// so first we cryptoInfo we will provide to LLM

const cryptoInfo = 
{   
    name:"CryptoCurrency",   // The name of first tool
    description: "We can give you the current price or other information related to cryptocurrency like bitcoin and ethereum etc",
    parameters: 
    {
        type: Type.OBJECT,  // This is an object
        properties:
        {
            coin:
            {
                type:Type.STRING,  // from that object the coin (key) expect string like example {coin : "bitcoin"}
                description: "It will be the name of the cryptocurrency like bitcoin, ethereum, etc"
            }
        },
        required:['coin'] // coin is required to provide context
    }
}

// second we provide weatherInfo to our LLM

const weatherInfo =
{
    name:"weatherInformation",
    description: "You can get the current weather information of any city like london, goa etc",
    parameters:
    {
        type:Type.OBJECT,
         properties:{
            city:{
                type:Type.STRING,
                description:"Name of the city for which I have to fetch weather information like london, goa etc"
            }
        },
        required:['city']
    }

}

// step 3 : we wrap this tools in tools aaray of oject like syntax this same synatx need to follow

const tools = [{
    functionDeclarations: [cryptoInfo,weatherInfo]
}]

// step 5 : maping

const toolFunctions = {
    "CryptoCurrency": CryptoCurrency,
    "weatherInformation":WeatherInformation
}

const History = [];

// step 4 : Create Agent (AI Model)
 async function runAgent()
 {
    while(true)
    {
        const result = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: History,  // we need to provide the history to LLM
        config: { tools }, // we need to provide the tools to LLM
       });

       if (result.functionCalls && result.functionCalls.length > 0){
        
        console.log("My function is called");
        const functionCall = result.functionCalls[0];
        // ex: {name:weatherinfo args:{city:"dellhi"}}
        const {name,args} = functionCall;  // from function call we extract name of the tool and there arguments

        // function called and we got response
        const response = await toolFunctions[name](args);

        const functionResponsePart = {
            name: functionCall.name,
            response: {
                result: response,
            },
        };

        // Send the function response back to the model.
       History.push({
       role: "model",
        parts: [{functionCall: functionCall}],
        });
        // this response is from api the user got also sent in history

        History.push({
            role:'user',
            parts:[{functionResponse: functionResponsePart}]
        })
       }
       else{
        History.push({
            role:'model',
            parts:[{text:result.text}]
        });
        console.log(result.text); //print result final
        break;
       } 

    }
 }

 // step 6 : Give input from user 

 while(true){
    
    const question = readlineSync.question('Ask me anything: ');

    if(question == 'exit'){
        break;
    }
    // whatever user asks that also push in history
    History.push({
        role:'user',
        parts:[{text:question}]
    });

    await runAgent();
}