# TrustChain 🔗

**TrustChain** è una piattaforma decentralizzata per la certificazione notarile di documenti su Blockchain.
Garantisce l'immutabilità, la data certa e l'integrità di qualsiasi file (PDF, immagini, contratti) sfruttando la sicurezza di Ethereum, senza mai compromettere la privacy del documento originale.

![TrustChain UI Preview](https://via.placeholder.com/800x400?text=TrustChain+Interface+Preview)

## ✨ Caratteristiche Principali

- **🔒 Privacy First**: I file non vengono mai caricati sui server o sulla blockchain. Viene calcolato solo l'Hash SHA-256 (l'impronta digitale) direttamente nel browser del client.
- **🛡️ Certificazione Admin**: Solo l'amministratore del contratto può notarizzare (creare) nuovi certificati.
- **✍️ Firma Multipla**: Chiunque può firmare digitalmente un documento già certificato per attestare la presa visione o l'approvazione.
- **🎨 Premium UI**: Interfaccia moderna "Dark Mode" con palette nera e verde, ispirata ai terminali e alla crittografia.
- **⚡ Real-time**: Feedback istantaneo sullo stato di certificazione e aggiornamento firme.

## 🛠️ Stack Tecnologico

- **Frontend**: Next.js 14 (App Router), React, TypeScript.
- **Styling**: Tailwind CSS, Lucide React (Icone).
- **Blockchain**: Solidity (Smart Contract), Ethers.js (Integrazione Web3).
- **Crittografia**: Web Crypto API (SHA-256 Client-side).

## 🚀 Come Iniziare

### Prerequisiti
- Node.js installato.
- MetaMask (o altro wallet Web3) installato nel browser.

### 1. Smart Contract (Deploy)
Il contratto si trova in `contracts/FileCertification.sol`.
1. Apri [Remix IDE](https://remix.ethereum.org/).
2. Incolla il codice del contratto.
3. Compila e fai il Deploy su una rete (es. Sepolia Testnet o Remix VM).
4. **Copia l'indirizzo del contratto**.

### 2. Avviare il Frontend
```bash
# Entra nella cartella frontend
cd frontend

# Installa le dipendenze
npm install

# Avvia il server di sviluppo
npm run dev
```
Apri `http://localhost:3000` nel browser.

### 3. Utilizzo
1. **Connetti** il tuo Wallet (bottone in alto a destra).
2. **Incolla** l'indirizzo del contratto nella barra di navigazione.
3. **Trascina** un file nell'area di upload.
4. **Certifica** (se sei Admin) o **Firma** (se sei Utente).

## 📄 Licenza
MIT License. Sentiti libero di usare e modificare questo progetto.
