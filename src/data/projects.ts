// Project_Dataset — the single source of truth for the Owner's projects.
//
// Categories follow the professional taxonomy (Generative AI, LLM & RAG,
// Computer Vision [which includes real-time detection & surveillance], NLP,
// Reinforcement Learning, AI for Agriculture & Science, Cloud & Distributed
// Systems, Desktop AI Applications). There is intentionally NO separate
// "Real-time Detection" category — those projects live under Computer Vision.
//
// Flagship projects are marked `featured` with a `featureOrder` and carry a
// rich `detail` case-study block surfaced in the project detail modal.

import type { Project } from './types';

export const projects: Project[] = [
  // ---------------------------------------------------------------------------
  // Production AI & full-stack (featured)
  // ---------------------------------------------------------------------------
  {
    id: 'ledgeriq',
    name: 'LedgerIQ',
    description:
      'Agents match B2B ledger entries, surface the discrepancies and send exceptions to a person for approval. Every step leaves an audit trail.',
    category: 'LLM & RAG',
    techStack: ['FastAPI', 'React', 'MongoDB', 'LangGraph', 'Python'],
    githubUrl:
      'https://github.com/keshav-077/Ledgeriq----Agentic-B2B-financial-reconciliation',
    liveUrl: 'http://54.66.101.162/',
  },
  {
    id: 'invoiceflow-ai',
    name: 'Zamp Invoice Processing',
    description:
      'Accounts payable from PDF to decision. Vision LLMs read each invoice, check it against purchase order data, then approve it or route the exception with a full audit trail.',
    category: 'LLM & RAG',
    techStack: ['FastAPI', 'React', 'Gemini', 'SQLite', 'Inngest'],
    githubUrl: 'https://github.com/keshav-077/zamp-Invoice-processing-from-PDF-to-decision',
    liveUrl: 'https://zamp-invoice-processing-from-pdf-to.vercel.app',
  },
  {
    id: 'paperloom',
    name: 'PaperLoom',
    description:
      'A studio for research papers. It traces claims to their sources, checks the evidence and produces structured output through an agent-ready workflow.',
    category: 'LLM & RAG',
    techStack: ['Next.js', 'TypeScript', 'Cloud Run', 'RAG'],
    githubUrl: 'https://github.com/keshav-077/paperloom',
    liveUrl: 'https://paperloom-40439816779.asia-south1.run.app/',
  },
  {
    id: 'neuralfolio',
    name: 'NeuralFolio',
    description:
      'A deep reinforcement learning portfolio manager that compares PPO, SAC and TD3 agents on asset allocation, with performance and stress-test analytics.',
    category: 'Reinforcement Learning',
    techStack: ['PyTorch', 'RL', 'Streamlit', 'Python'],
    githubUrl: 'https://github.com/keshav-077/NeuralFolio---Deep-RL-Portfolio-Manager',
  },
  {
    id: 'logisticshub',
    name: 'LogisticsHub Analytics',
    description:
      'A last-mile delivery data platform: synthetic parcel data, Snowflake and dbt transforms, and several ML models for operational analytics and forecasting.',
    category: 'Cloud & Distributed Systems',
    techStack: ['Snowflake', 'dbt', 'Python', 'ML'],
    githubUrl: 'https://github.com/keshav-077/LogisticsHub-Analytics-Platform',
  },
  {
    id: 'fraud-detection-mlops',
    name: 'Fraud Detection MLOps',
    description:
      'An MLOps pipeline for fraud detection, covering training, evaluation and deployment for model serving.',
    category: 'Cloud & Distributed Systems',
    techStack: ['Python', 'MLOps', 'Scikit-learn', 'MLflow'],
    githubUrl: 'https://github.com/keshav-077/Fraud-Detection-MLOps-System',
  },
  {
    id: 'attritionlens',
    name: 'AttritionLens',
    description:
      'A Streamlit app for HR teams that predicts employee attrition with a Random Forest, with interactive exploration and risk segments.',
    category: 'AI for Agriculture & Science',
    techStack: ['Streamlit', 'Scikit-learn', 'Pandas', 'Python'],
    githubUrl: 'https://github.com/keshav-077/AttritionLens',
  },
  {
    id: 'hinglish-turn-detector',
    name: 'Hinglish Turn Detector',
    description:
      'A dual-scale model built on Whisper that finds where one speaker’s turn ends in Hinglish conversation, for voice agents and speech recognition.',
    category: 'NLP',
    techStack: ['Whisper', 'PyTorch', 'Hugging Face', 'Gradio'],
    githubUrl: 'https://github.com/keshav-077/hinglish-turn-detector',
  },
  {
    id: 'multibax-sklearn',
    name: 'multibax-sklearn',
    description:
      'A reproduction of multibax-style tabular ML workflows in scikit-learn, with experiments and benchmarks.',
    category: 'AI for Agriculture & Science',
    techStack: ['Scikit-learn', 'Python', 'Pandas'],
    githubUrl: 'https://github.com/keshav-077/multibax-sklearn-reproduction',
  },
  {
    id: 'espcn-super-resolution',
    name: 'ESPCN Super-Resolution',
    description:
      'A sub-pixel CNN that upscales a single image. The upscaling happens in the sub-pixel convolution layers, which keeps compute low.',
    category: 'Computer Vision',
    techStack: ['TensorFlow', 'CNN', 'Super-Resolution'],
    githubUrl: 'https://github.com/keshav-077/ESPCN-SubPixel-Super-Resolution',
  },
  {
    id: 'aeroscale-sr',
    name: 'AeroScale SR',
    description:
      'A deep learning pipeline that upscales and enhances satellite and aerial imagery.',
    category: 'Computer Vision',
    techStack: ['PyTorch', 'Super-Resolution', 'Python'],
    githubUrl: 'https://github.com/keshav-077/AeroScale-SR',
  },
  {
    id: 'stock-price-predictor',
    name: 'Stock Price Predictor',
    description:
      'Time-series models that forecast equity prices, with feature engineering, training pipelines and evaluation metrics.',
    category: 'AI for Agriculture & Science',
    techStack: ['LSTM', 'Pandas', 'Scikit-learn', 'Python'],
    githubUrl: 'https://github.com/keshav-077/stock-price-predictor',
  },

  // ---------------------------------------------------------------------------
  // LLM & RAG
  // ---------------------------------------------------------------------------
  {
    id: 'healthcare-assistant',
    name: 'Bloom Health Assistant',
    description:
      'A medical RAG assistant that grounds every answer in retrieved sources. LangGraph runs the flow, with layered safety guardrails, MCP tooling and a 21-table clinical data model.',
    category: 'LLM & RAG',
    techStack: ['LangChain', 'RAG', 'OpenAI', 'Pinecone'],
    githubUrl: 'https://github.com/keshav-077/medical-chatbot-rag',
    liveUrl: 'https://medical-chatbot-179320.vercel.app',
    detail: {
      problem:
        'Patients and clinicians struggle to get quick, reliable answers from dense medical literature, and general-purpose chatbots hallucinate clinically unsafe information.',
      solution:
        'A Retrieval-Augmented Generation assistant that retrieves from a curated medical knowledge base and grounds every LLM response in retrieved sources to reduce hallucination.',
      architecture:
        'Documents are embedded and stored in Pinecone; LangChain performs semantic retrieval on each query and feeds the grounded context to OpenAI GPT for generation. Deployed as a web app on Vercel.',
      features: [
        'Context-grounded medical answers',
        'Semantic vector retrieval over a medical corpus',
        'Conversational memory',
        'Source-grounded generation to limit hallucination',
      ],
      challenges:
        'Splitting medical documents into meaningful chunks, limiting hallucination on clinical topics, and keeping retrieval and generation fast.',
      relatedTech: ['LangChain', 'Pinecone', 'OpenAI GPT', 'Vercel'],
    },
  },
  {
    id: 'source-code-analysis-chatbot',
    name: 'Source Code Analysis Chatbot',
    description:
      'Ask questions about a large codebase in plain language. LangChain and a FAISS vector store find the relevant code and ground the answers.',
    category: 'LLM & RAG',
    techStack: ['LangChain', 'RAG', 'FAISS', 'GPT'],
    githubUrl: 'https://github.com/keshav-077/source-code-analysis-using-langchain',
    detail: {
      problem:
        'Understanding a large, unfamiliar codebase is slow and manual, and keyword search misses semantic intent.',
      solution:
        'A RAG chatbot that ingests a repository and answers natural-language questions about it with contextual, code-aware responses.',
      architecture:
        'Code files are loaded and chunked, embedded into a FAISS vector store, and retrieved by LangChain to ground GPT answers about the codebase.',
      features: [
        'Repository ingestion and indexing',
        'Semantic code search',
        'Contextual explanations of code',
        'Natural-language Q&A over source',
      ],
      challenges:
        'Chunking source code in semantically meaningful units and working within LLM context-window limits for large repos.',
      relatedTech: ['LangChain', 'FAISS', 'OpenAI GPT'],
    },
  },
  {
    id: 'vertexai-rag',
    name: 'VertexAI RAG Implementation',
    description:
      'A complete retrieval-augmented generation pipeline on Google Cloud Vertex AI, from document retrieval to the LLM’s answer.',
    category: 'LLM & RAG',
    techStack: ['VertexAI', 'RAG', 'GCP', 'LangChain'],
    githubUrl: 'https://github.com/keshav-077/vertexai-rag-implementation',
  },
  {
    id: 'vertexai-llm-finetuning',
    name: 'VertexAI LLM Fine-Tuning',
    description:
      'A supervised fine-tuning pipeline for large language models on Vertex AI: data preparation, training configuration and deployment.',
    category: 'LLM & RAG',
    techStack: ['VertexAI', 'Fine-Tuning', 'GCP', 'LLM'],
    githubUrl: 'https://github.com/keshav-077/vertexai-llm-finetuning',
  },
  {
    id: 'vertexai-gemini-chatbot',
    name: 'VertexAI Gemini Chatbot',
    description:
      'A conversational chatbot on Google’s Gemini model through Vertex AI, with streaming responses and tuned prompts.',
    category: 'LLM & RAG',
    techStack: ['Gemini', 'VertexAI', 'GCP', 'Chatbot'],
    githubUrl: 'https://github.com/keshav-077/vertexai-gemini-chatbot',
  },
  {
    id: 'chainlit-llm-assistant',
    name: 'Chainlit LLM Assistant',
    description:
      'A chat assistant built on the Chainlit framework, with LLM replies and rich interface elements inside the conversation.',
    category: 'LLM & RAG',
    techStack: ['Chainlit', 'LLM', 'Python', 'AI'],
    githubUrl: 'https://github.com/keshav-077/chainlit-llm-assistant',
  },
  {
    id: 'vibe-apply-job-automation',
    name: 'Vibe Apply',
    description:
      'Job search automation that scrapes listings, writes a tailored cover letter for each and sends personalized cold emails.',
    category: 'LLM & RAG',
    techStack: ['Automation', 'NLP', 'Python', 'LLM'],
    githubUrl: 'https://github.com/keshav-077/-Job-Application-Assistant-HackByte3.0',
  },

  // ---------------------------------------------------------------------------
  // Computer Vision (includes real-time detection & surveillance)
  // ---------------------------------------------------------------------------
  {
    id: 'ai-border-security',
    name: 'AI-Driven Border Security & Strategic Management System',
    description:
      'Border surveillance notebooks and a training pipeline that pair Haar cascade face detection with LBPH face recognition for identity checks.',
    category: 'Computer Vision',
    techStack: ['OpenCV', 'Haar Cascades', 'LBPH', 'Python', 'YOLO'],
    githubUrl:
      'https://github.com/keshav-077/AI-Driven-Border-Security-and-Strategic-Management-System',
    detail: {
      problem:
        'Watching a border by hand is slow, and identity checks depend on someone noticing the right face.',
      solution:
        'Notebook-driven workflows that find faces with Haar cascades and recognize them with LBPH, laid out so newer detectors can replace each stage.',
      architecture:
        'OpenCV capture and preprocessing, Haar-based face detection, LBPH recognizer for identity labels, and experiment artifacts for strategic monitoring scenarios.',
      features: [
        'Haar cascade face detection',
        'LBPH face recognition pipeline',
        'OpenCV video / image workflows',
        'Training and evaluation notebooks',
      ],
      challenges:
        'Moving from classical detectors to modern ones, with published weights, demos and evaluation.',
      relatedTech: ['OpenCV', 'Haar Cascades', 'LBPH'],
    },
  },
  {
    id: 'intelligent-vehicle-recognition-alpr',
    name: 'Intelligent Vehicle Recognition Platform (ALPR)',
    description:
      'Automatic license plate recognition that detects vehicles with YOLOv5, crops the plate and reads it with InceptionResNetV2 and Tesseract. It ships as a Flask app, a Streamlit demo and a documented REST API that returns plate text, confidence scores and bounding boxes.',
    category: 'Computer Vision',
    techStack: [
      'Python',
      'TensorFlow',
      'Keras',
      'OpenCV',
      'PIL',
      'YOLOv5',
      'ONNX',
      'InceptionResNetV2',
      'Tesseract OCR',
      'PyTesseract',
      'Flask',
      'Streamlit',
      'Bootstrap 5',
      'Gunicorn',
    ],
    githubUrl: 'https://github.com/keshav-077/intelligent-vehicle-recognition-platform',
    detail: {
      problem:
        'Automating reliable vehicle and license-plate recognition for access control and monitoring requires joining detection, cropping and OCR into one service.',
      solution:
        'A platform that detects vehicles, isolates the plate and reads its text, available through a Flask production app, a Streamlit demo and a documented REST API.',
      architecture:
        'YOLOv5 detects the vehicle and localizes the plate region; the cropped plate is passed to InceptionResNetV2 and Tesseract OCR for recognition. A Flask app (port 5000) serves production traffic behind Gunicorn, a Streamlit app (port 8501) provides an interactive demo, and a REST API returns recognized plate text, confidence scores, and bounding-box coordinates.',
      features: [
        'YOLOv5 vehicle detection and plate localization',
        'InceptionResNetV2 + Tesseract OCR plate recognition',
        'Documented REST API (plate text, confidence, bounding boxes)',
        'Dual interfaces: Flask production app and Streamlit demo',
      ],
      challenges:
        'Keeping OCR accurate across plate styles and lighting while the detection and OCR stages stay responsive.',
      relatedTech: ['YOLOv5', 'InceptionResNetV2', 'Tesseract OCR', 'Flask', 'Streamlit'],
    },
  },
  {
    id: 'deepfake-detection',
    name: 'Deepfake Detection',
    description:
      'A detector for manipulated video. EfficientNet-B0 reads each frame and a BiLSTM follows how the frames change over time.',
    category: 'Computer Vision',
    techStack: ['EfficientNet', 'BiLSTM', 'PyTorch', 'CNN'],
    githubUrl: 'https://github.com/keshav-077/DeepFake-Detection-using-Deep-Learning',
    results: [{ value: '97%', label: 'classification accuracy on Celeb-DF v2' }],
    detail: {
      problem:
        'Manipulated video erodes trust in digital media, and a single frame is rarely enough to catch it.',
      solution:
        'A detector that combines spatial and temporal signals to classify a video as authentic or manipulated.',
      architecture:
        'EfficientNet-B0 extracts per-frame spatial features which are sequenced through a BiLSTM to model temporal inconsistencies, followed by a classification head.',
      features: [
        'Spatial + temporal deepfake detection',
        'Frame-sequence modeling with BiLSTM',
        'Authentic or manipulated classification',
      ],
      challenges:
        'Generalizing across different manipulation techniques and compression artifacts without overfitting to a single dataset.',
      relatedTech: ['EfficientNet-B0', 'BiLSTM', 'PyTorch'],
    },
  },
  {
    id: 'object-detection-hackbyte',
    name: 'Duality HackByte Object Detection',
    description:
      'A lightweight object detection pipeline on YOLOv8s, with augmentation and tuned hyperparameters for the Duality HackByte competition dataset.',
    category: 'Computer Vision',
    techStack: ['YOLOv8s', 'Augmentation', 'Python', 'CV'],
    githubUrl:
      'https://github.com/keshav-077/Duality-HackByte-Object-Detection-using-YOLOv8s',
  },
  {
    id: 'sign-language-detection',
    name: 'Sign Language Detection',
    description:
      'Real-time recognition of sign language gestures, using MediaPipe hand tracking and custom CNNs.',
    category: 'Computer Vision',
    techStack: ['MediaPipe', 'CNN', 'TensorFlow', 'OpenCV'],
    githubUrl: 'https://github.com/keshav-077/Sign_Language_Detection',
  },

  // ---------------------------------------------------------------------------
  // Generative AI
  // ---------------------------------------------------------------------------
  {
    id: 'dcgan-image-generation',
    name: 'Image Generation with DCGAN',
    description:
      'A deep convolutional GAN for image synthesis, built with transposed convolution layers and progressive training.',
    category: 'Generative AI',
    techStack: ['DCGAN', 'PyTorch', 'GANs', 'CNN'],
    githubUrl: 'https://github.com/keshav-077/1mage-Generation-using-DCGAN',
  },
  {
    id: 'vae-digit-generation',
    name: 'Digit Generation with VAE',
    description:
      'A variational autoencoder in TensorFlow and Keras that learns a latent space and decodes new MNIST-style digits from it.',
    category: 'Generative AI',
    techStack: ['VAE', 'TensorFlow', 'Keras', 'Generative'],
    githubUrl: 'https://github.com/keshav-077/Digit-Generation-Using-VAE',
  },
  {
    id: 'progressive-gan',
    name: 'Progressive GAN Implementation',
    description:
      'A progressive growing GAN that scales from 4×4 to 256×256 pixels by adding layers with smooth transitions.',
    category: 'Generative AI',
    techStack: ['PyTorch', 'GANs', 'Progressive Training', 'CNN'],
    githubUrl: 'https://github.com/keshav-077/Progressive-GAN-Implementation',
  },
  {
    id: 'wgan',
    name: 'Wasserstein GAN (WGAN)',
    description:
      'A Wasserstein GAN that trains on Earth Mover’s distance, for steadier adversarial training and better convergence.',
    category: 'Generative AI',
    techStack: ['WGAN', 'PyTorch', 'GANs', 'Optimization'],
    githubUrl: 'https://github.com/keshav-077/WGAN-GAN-Implementation',
  },
  {
    id: 'srgan',
    name: 'Super-Resolution GAN (SRGAN)',
    description:
      'Single-image super-resolution at 4× with perceptual loss and adversarial training, aimed at sharp, natural detail.',
    category: 'Generative AI',
    techStack: ['SRGAN', 'PyTorch', 'Super-Resolution', 'CNN'],
    githubUrl: 'https://github.com/keshav-077/Super-Resolution-GAN-SRGAN',
  },
  {
    id: 'cyclegan',
    name: 'CycleGAN Image Translation',
    description:
      'Image-to-image translation between two domains with cycle-consistent adversarial networks, with no paired training data.',
    category: 'Generative AI',
    techStack: ['CycleGAN', 'PyTorch', 'Image Translation', 'GANs'],
    githubUrl: 'https://github.com/keshav-077/CycleGAN-Image-Translation',
  },
  {
    id: 'ddpm-diffusion',
    name: 'Diffusion Models (DDPM)',
    description:
      'Denoising diffusion probabilistic models in TensorFlow: images made by removing noise one step at a time.',
    category: 'Generative AI',
    techStack: ['DDPM', 'TensorFlow', 'Diffusion', 'Generative'],
    githubUrl: 'https://github.com/keshav-077/Diffusion-Models-Implementation',
  },
  {
    id: 'clothes-inpainting-sam',
    name: 'Clothes Inpainting with SAM',
    description:
      'Clothes replacement in photos. Meta’s Segment Anything Model isolates the garment and Stable Diffusion paints a new one in its place.',
    category: 'Generative AI',
    techStack: ['SAM', 'Stable Diffusion', 'Inpainting', 'Python'],
    githubUrl: 'https://github.com/keshav-077/clothes-inpainting-sam',
  },
  {
    id: 'multimodal-generation-ai',
    name: 'Multimodal Generation AI',
    description:
      'Images from text prompts. CLIP scores how well the picture matches the words and VQGAN draws it.',
    category: 'Generative AI',
    techStack: ['CLIP', 'VQGAN', 'PyTorch', 'Multimodal'],
    githubUrl: 'https://github.com/keshav-077/multimodal-generation-ai',
  },

  // ---------------------------------------------------------------------------
  // NLP
  // ---------------------------------------------------------------------------
  {
    id: 'language-translation-summarization',
    name: 'Language Translation & Summarization',
    description:
      'Translation across languages with mBART and abstractive summaries of long documents with Pegasus, in one pipeline.',
    category: 'NLP',
    techStack: ['mBART', 'Pegasus', 'HuggingFace', 'NLP'],
    githubUrl: 'https://github.com/keshav-077/Language-Translation-and-Summarization',
    results: [
      { value: '27.4', label: 'BLEU, mBART from Hindi to English' },
      { value: '30.12', label: 'ROUGE-L, Pegasus summaries' },
    ],
    detail: {
      problem:
        'Reading long documents in another language is slow, and most tools translate or summarize but do not do both well together.',
      solution:
        'An end-to-end pipeline that translates across languages and produces abstractive summaries of long documents.',
      architecture:
        'mBART performs multilingual translation and Pegasus generates abstractive summaries, both served through Hugging Face Transformers.',
      features: [
        'Multi-language translation',
        'Abstractive long-document summarization',
        'Composable translate-then-summarize pipeline',
      ],
      challenges:
        'Handling long documents within model limits while preserving meaning across translation and summarization.',
      relatedTech: ['mBART', 'Pegasus', 'Hugging Face Transformers'],
    },
  },
  {
    id: 'sentiment-analysis-engine',
    name: 'Sentiment / Hate Speech Detection',
    description:
      'An NLP classifier that detects toxic, aggressive and hateful language in online messages, for real-time moderation.',
    category: 'NLP',
    techStack: ['NLP', 'Classification', 'Python', 'ML'],
    githubUrl: 'https://github.com/keshav-077/Sentiment_analysis',
  },

  // ---------------------------------------------------------------------------
  // Reinforcement Learning
  // ---------------------------------------------------------------------------
  {
    id: 'rl-music-recommendation',
    name: 'Music Recommendation System',
    description:
      'A music recommender that adapts to each listener’s patterns through reward-driven reinforcement learning.',
    category: 'Reinforcement Learning',
    techStack: ['RL', 'Python', 'Gym', 'PyTorch'],
    githubUrl:
      'https://github.com/keshav-077/Music-Recommend-system-using-Reinforcement-Learning',
  },

  // ---------------------------------------------------------------------------
  // AI for Agriculture & Science
  // ---------------------------------------------------------------------------
  {
    id: 'crop-disease-detection',
    name: 'Crop Detection',
    description:
      'A CNN that classifies crops and their diseases from photos of leaves, so farmers can act early.',
    category: 'AI for Agriculture & Science',
    techStack: ['CNN', 'TensorFlow', 'OpenCV', 'Agriculture'],
    githubUrl: 'https://github.com/keshav-077/Crop_Detection',
  },
  {
    id: 'earthquake-prediction',
    name: 'Earthquake Magnitude Prediction',
    description:
      'LSTM networks trained on historical geological data to forecast earthquake magnitude, with features built for temporal patterns.',
    category: 'AI for Agriculture & Science',
    techStack: ['LSTM', 'Scikit-learn', 'TensorFlow', 'Pandas'],
    githubUrl: 'https://github.com/keshav-077/Earthquake_prediction',
  },

  // ---------------------------------------------------------------------------
  // Cloud & Distributed Systems
  // ---------------------------------------------------------------------------
  {
    id: 'cloudstack-messenger',
    name: 'CloudStack Messenger',
    description:
      'A cloud-native messaging platform with a React client, Go services, PostgreSQL, Redis and Nginx, deployed in Docker containers.',
    category: 'Cloud & Distributed Systems',
    techStack: ['React', 'Go', 'PostgreSQL', 'Redis', 'Nginx', 'Docker'],
    githubUrl: 'https://github.com/keshav-077/cloudstack-messenger',
    detail: {
      problem:
        'Building a scalable, real-time messaging platform requires coordinating multiple services, persistence, and low-latency delivery.',
      solution:
        'A cloud-native messaging platform built as containerized microservices with a React client and a Go backend.',
      architecture:
        'A React frontend talks to Go microservices behind an Nginx gateway; PostgreSQL provides durable storage and Redis handles caching / real-time delivery, all packaged with Docker.',
      features: [
        'Real-time messaging',
        'Microservices architecture',
        'Containerized deployment with Docker',
        'PostgreSQL persistence + Redis caching',
      ],
      challenges:
        'Ensuring reliable real-time delivery and orchestrating multiple services with consistent state.',
      relatedTech: ['React', 'Go', 'PostgreSQL', 'Redis', 'Nginx', 'Docker'],
    },
  },
  {
    id: 'broken-semantic-search',
    name: 'Broken Semantic Search (Fixed)',
    description:
      'A semantic search service that had stopped working. Debugging the embedding and query pipeline brought back correct retrieval and ranking.',
    category: 'Cloud & Distributed Systems',
    techStack: ['Python', 'Vector Search', 'Embeddings', 'Debugging'],
    githubUrl: 'https://github.com/keshav-077/broken-semantic-search-v3-fixed',
  },
  {
    id: 'durable-queue-wal',
    name: 'Durable Queue (Write-Ahead Log Recovery)',
    description:
      'A message queue that writes to a log first, so it can recover from a crash and still deliver every message reliably.',
    category: 'Cloud & Distributed Systems',
    techStack: ['Python', 'Write-Ahead Log', 'Systems', 'Fault Tolerance'],
    githubUrl:
      'https://github.com/keshav-077/Durable-Queue-WAL-Recovery-Implementation',
  },

  // ---------------------------------------------------------------------------
  // Desktop AI Applications
  // ---------------------------------------------------------------------------
  {
    id: 'dontcaught-ai-assistant',
    name: 'DontCaught',
    description:
      'A lightweight desktop AI assistant built with Tauri and React. Its translucent overlay stays invisible to video calls and screen recordings while it helps in real time.',
    category: 'Desktop AI Applications',
    techStack: ['Tauri', 'React', 'AI', 'Desktop'],
    githubUrl: 'https://github.com/keshav-077/Dontcaught-AI-assistant',
  },
];

export default projects;
