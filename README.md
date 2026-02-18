## 🏗️ High-Level Architecture Diagram

```mermaid
flowchart TD

    A[User CLI Input] --> B[History Array - Conversation Log]
    B --> C[Gemini Model gemini-2.5-flash]

    C -->|Direct Response| D[Print Final Response to Console]

    C -->|Function Call| E[Tool Dispatcher - toolFunctions Map]

    E --> F[CryptoCurrency Tool]
    E --> G[WeatherInformation Tool]

    F --> H[CoinGecko API]
    G --> I[Weather API]

    H --> J[Tool Response]
    I --> J

    J --> B
    B --> C
    C --> D
```
