export const TESTNET_EVIDENCE = {
  generatedAt: "2026-12-19T18:06:11.421Z",
  network: "Stellar Testnet (Test SDF Network ; September 2015)",
  rpcUrl: "https://soroban-testnet.stellar.org",
  horizonUrl: "https://horizon-testnet.stellar.org",
  explorerBaseUrl: "https://stellar.expert/explorer/testnet",
  contracts: {
    aegisCore: {
      id: "CDJAZ6GLBEDV2FQZF5TO75WXRJMRPVC6UKQW3Q5WQMJXZ6Q6DWCFUVY2",
      explorerUrl:
        "https://stellar.expert/explorer/testnet/contract/CDJAZ6GLBEDV2FQZF5TO75WXRJMRPVC6UKQW3Q5WQMJXZ6Q6DWCFUVY2",
      wasmHash:
        "d3bfb5d99eb02ee3ab47239fc0079e38c249657cec5bef0d7fa17749f6bf777a",
      deployTx: {
        hash: "84c67b624af2ec7ddf50e70f5dc57c094587b553e95607258d77c2f0175b7ba5",
        ledger: 6335075,
        createdAt: "2026-12-19T16:50:30Z",
        explorerUrl:
          "https://stellar.expert/explorer/testnet/tx/84c67b624af2ec7ddf50e70f5dc57c094587b553e95607258d77c2f0175b7ba5",
      },
      initializeTx: {
        hash: "bf1ec49d9eb92bb66c8f397928d8cf9fd907b49f7a718b9c753ec7bca3a09b68",
        ledger: 6335077,
        createdAt: "2026-12-19T16:50:40Z",
        explorerUrl:
          "https://stellar.expert/explorer/testnet/tx/bf1ec49d9eb92bb66c8f397928d8cf9fd907b49f7a718b9c753ec7bca3a09b68",
      },
      linkReflectorTx: {
        hash: "5ecf2828a32446d43764a007126daf86c52100cecf35dccd95d911c5b9eadd02",
        ledger: 6335079,
        createdAt: "2026-12-19T16:50:50Z",
        explorerUrl:
          "https://stellar.expert/explorer/testnet/tx/5ecf2828a32446d43764a007126daf86c52100cecf35dccd95d911c5b9eadd02",
      },
      setZkVkTx: {
        hash: "e557abc1a4fa2400f0c4080f470ea134fa8cbf5d4959b91ea30d45c6e8596877",
        ledger: 6335960,
        createdAt: "2026-12-19T18:04:15Z",
        explorerUrl:
          "https://stellar.expert/explorer/testnet/tx/e557abc1a4fa2400f0c4080f470ea134fa8cbf5d4959b91ea30d45c6e8596877",
      },
    },
    aegisSmartWallet: {
      id: "CAKKEBZMPPCFNKPE5QLNLVS5URFB4SL5FPE3PZB7HYT3NBONNIBZO7G4",
      explorerUrl:
        "https://stellar.expert/explorer/testnet/contract/CAKKEBZMPPCFNKPE5QLNLVS5URFB4SL5FPE3PZB7HYT3NBONNIBZO7G4",
      wasmHash:
        "d5802a1b5c2f1ed80a2fe635a21b8cf01b0360ea5161386c71a4323cdcdd5c35",
      deployTx: {
        hash: "abacb5a60e655f4ba85fbebf1d33911628017ca56056876ec9e1a2cab37466f1",
        ledger: 6335958,
        createdAt: "2026-12-19T18:04:05Z",
        explorerUrl:
          "https://stellar.expert/explorer/testnet/tx/abacb5a60e655f4ba85fbebf1d33911628017ca56056876ec9e1a2cab37466f1",
      },
      passkeyCurve: "secp256r1 (NIST P-256 WebAuthn)",
      credentialId: "aegis-passkey-testnet-01",
      guardianAddress:
        "GAPJFACE5I6MLCBHZ3WVEROCUPF4MT3NRRRKMSGES5LZBALAFDI2YNKU",
    },
    reflectorFxOracle: {
      id: "CCSSOHTBL3LEWUCBBEB5NJFC2OKFRC74OWEIJIZLRJBGAAU4VMU5NV4W",
      explorerUrl:
        "https://stellar.expert/explorer/testnet/contract/CCSSOHTBL3LEWUCBBEB5NJFC2OKFRC74OWEIJIZLRJBGAAU4VMU5NV4W",
      standard: "SEP-0040",
      decimals: 14,
      liveTestnetAssets: [
        "EUR",
        "GBP",
        "CHF",
        "CAD",
        "MXN",
        "ARS",
        "BRL",
        "THB",
        "XAU",
      ],
      verifiedQuotes: [
        {
          symbol: "BRL",
          pair: "BRL / USD",
          unitPriceUsd: 0.17632,
          usdPerUnitInverse: 5.6715,
          milestoneAmountTokens: 250,
          localEquivalent: 1417.88,
          oracleDateIso: "2026-12-19T18:00:00.000Z",
        },
        {
          symbol: "MXN",
          pair: "MXN / USD",
          unitPriceUsd: 0.050028,
          usdPerUnitInverse: 19.9887,
          milestoneAmountTokens: 250,
          localEquivalent: 4997.17,
          oracleDateIso: "2026-12-19T18:00:00.000Z",
        },
        {
          symbol: "ARS",
          pair: "ARS / USD",
          unitPriceUsd: 0.000616,
          usdPerUnitInverse: 1622.943,
          milestoneAmountTokens: 250,
          localEquivalent: 405735.75,
          oracleDateIso: "2026-12-19T18:00:00.000Z",
        },
        {
          symbol: "EUR",
          pair: "EUR / USD",
          unitPriceUsd: 1.0704,
          usdPerUnitInverse: 0.9342,
          milestoneAmountTokens: 250,
          localEquivalent: 233.56,
          oracleDateIso: "2026-12-19T18:00:00.000Z",
        },
      ],
    },
    nativeXlmSac: {
      id: "CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC",
      explorerUrl:
        "https://stellar.expert/explorer/testnet/contract/CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC",
    },
  },
  accounts: {
    adminAndTreasury:
      "GBRPCRGJY264NO5F6HULOSCOTGUEZO2PUM2COAGL7N2K77JAIE3J73NV",
    client: "GAHVK25KAU6RBVCGAV7QCDPKOYTQFXONVR65YVJGZBKG4Y3NFCYQIHQP",
    freelancer: "GA3XIRHLP3ZYZGICZOLQUCXZAFYVPUP7K5WKY3FEN6KJUIPHREKEX6LE",
    arbiterAndGuardian:
      "GAPJFACE5I6MLCBHZ3WVEROCUPF4MT3NRRRKMSGES5LZBALAFDI2YNKU",
  },
  endToEndFlow: {
    dealId: 1,
    title: "Identidad Visual y App Web — Estudio Lima (500 XLM Testnet)",
    asset: "XLM (Native SAC SEP-41 Testnet)",
    totalAmount: 500,
    proposedProtocolFeeBps: 50,
    autoReleaseWindowSecs: 60,
    autoReleaseInitiator:
      "GA3XIRHLP3ZYZGICZOLQUCXZAFYVPUP7K5WKY3FEN6KJUIPHREKEX6LE",
    steps: [
      {
        id: "create_fund",
        labelEs: "1. Acuerdo y depósito de 500 XLM (2 entregas de 250)",
        labelEn: "1. Agreement & 500 XLM deposit (2 deliveries of 250)",
        fnName: "create_deal (fund_now = true)",
        initiatorEs: "Cliente (GAHVK...IHQP)",
        initiatorEn: "Client (GAHVK...IHQP)",
        hash: "a6cf9ed88261af3815e0b3385e1e101760e4d607640da6d42289c8ef8d4a21e2",
        ledger: 6335961,
        createdAt: "2026-12-19T18:04:20Z",
        observedSecs: 4.97,
        explorerUrl:
          "https://stellar.expert/explorer/testnet/tx/a6cf9ed88261af3815e0b3385e1e101760e4d607640da6d42289c8ef8d4a21e2",
      },
      {
        id: "submit_ms0",
        labelEs: "2. Registro de huella local SHA-256 (Entrega 1)",
        labelEn: "2. Local SHA-256 fingerprint anchored (Delivery 1)",
        fnName: "submit_milestone (index = 0)",
        initiatorEs: "Profesional (GA3XI...X6LE)",
        initiatorEn: "Professional (GA3XI...X6LE)",
        hash: "493734400ed995ec9552938695f6db8d4ccfbadb9da2962eee13a7e421b9fcf2",
        ledger: 6335963,
        createdAt: "2026-12-19T18:04:30Z",
        observedSecs: 7.62,
        sha256:
          "e60ea78b2e2ff68e1d27b5ebbaa6a3fac8b21236eea473b490d4f353c2f30119",
        fileName: "Entrega-01-Identidad-Visual-Estudio-Lima.pdf",
        explorerUrl:
          "https://stellar.expert/explorer/testnet/tx/493734400ed995ec9552938695f6db8d4ccfbadb9da2962eee13a7e421b9fcf2",
      },
      {
        id: "approve_ms0",
        labelEs: "3. Aprobación del cliente y pago de Entrega 1 (248,75 neto + 1,25 tarifa propuesta 0,5%)",
        labelEn: "3. Client approval & Delivery 1 payout (248.75 net + 1.25 proposed 0.5% fee)",
        fnName: "approve_milestone (index = 0)",
        initiatorEs: "Cliente (GAHVK...IHQP)",
        initiatorEn: "Client (GAHVK...IHQP)",
        hash: "d4431b93c87bde56c0beb6fb61533836e77431796decbbc927c24434068037ca",
        ledger: 6335964,
        createdAt: "2026-12-19T18:04:35Z",
        observedSecs: 4.85,
        explorerUrl:
          "https://stellar.expert/explorer/testnet/tx/d4431b93c87bde56c0beb6fb61533836e77431796decbbc927c24434068037ca",
      },
      {
        id: "submit_ms1",
        labelEs: "4. Registro de huella local SHA-256 (Entrega 2 · plazo de prueba 60 s)",
        labelEn: "4. Local SHA-256 fingerprint anchored (Delivery 2 · 60s test window)",
        fnName: "submit_milestone (index = 1)",
        initiatorEs: "Profesional (GA3XI...X6LE)",
        initiatorEn: "Professional (GA3XI...X6LE)",
        hash: "f78d9ddbffb980e60a7818bbd7116dede3a6a798549ec7a1d1891fb37e09a5ca",
        ledger: 6335965,
        createdAt: "2026-12-19T18:04:40Z",
        observedSecs: 4.77,
        sha256:
          "7f44765f2b5160eb87bac784f8975f5f027ed94d722e6516ba26755389785af4",
        fileName: "Entrega-02-Prototipo-Interactivo-Handoff.fig",
        explorerUrl:
          "https://stellar.expert/explorer/testnet/tx/f78d9ddbffb980e60a7818bbd7116dede3a6a798549ec7a1d1891fb37e09a5ca",
      },
      {
        id: "claim_auto_ms1",
        labelEs: "5. Liberación tras vencer plazo de 60 s (transacción enviada por la cuenta del profesional)",
        labelEn: "5. Post-deadline release after 60s (transaction sent by professional's account)",
        fnName: "claim_auto_release (index = 1)",
        initiatorEs: "Profesional — iniciador identificable (GA3XI...X6LE)",
        initiatorEn: "Professional — identifiable initiator (GA3XI...X6LE)",
        hash: "19fa2e0ffd00434f7100201c076ce99755401ef375cab4bf8e6ecab9f7abd08b",
        ledger: 6335980,
        createdAt: "2026-12-19T18:05:55Z",
        observedSecs: 11.73,
        explorerUrl:
          "https://stellar.expert/explorer/testnet/tx/19fa2e0ffd00434f7100201c076ce99755401ef375cab4bf8e6ecab9f7abd08b",
      },
    ],
  },
  zkVerificationFlow: {
    dealId: 2,
    title: "Auditoría Confidencial BN254 ZK (100 XLM Testnet)",
    curve: "BN254 Groth16 (env.crypto().bn254().pairing_check)",
    statementEs:
      "Demuestra conocimiento matemático de un testigo privado consistente con el compromiso público registrado (public_commitment) y la clave de verificación del contrato, sin exponer metadatos confidenciales. No evalúa ni garantiza la calidad subjetiva del entregable.",
    statementEn:
      "Proves mathematical knowledge of a private witness consistent with the anchored public_commitment and contract verification key without exposing confidential metadata. It does not evaluate or certify subjective work quality.",
    publicInputs: "public_commitment = 0x0000...0005 (scalar Bn254Fr), deal_id = 2, milestone_index = 0",
    zkVerifiedOnChain: true,
    createDealHash:
      "1dc9a97916eb481768f770a3c5fe562f2aa3cb042e4cd3ee287fba119bdaf675",
    submitZkHash:
      "253d93dfcb660d796488104bde477b49d32821dd6833b879cf7a5a855442323d",
    submitZkLedger: 6335983,
    submitZkObservedSecs: 3.17,
    submitZkExplorerUrl:
      "https://stellar.expert/explorer/testnet/tx/253d93dfcb660d796488104bde477b49d32821dd6833b879cf7a5a855442323d",
  },
} as const;
