// Configuração do Firebase
const firebaseConfig = {
    apiKey: "AIzaSyAs9wL6DjQWvL9DkVXQoTTwSw89sQktq3c",
    authDomain: "relatoriocaixas-ade6f.firebaseapp.com",
    projectId: "relatoriocaixas-ade6f",
    storageBucket: "relatoriocaixas-ade6f.firebasestorage.app",
    messagingSenderId: "316093533765",
    appId: "1:316093533765:web:ff64246e827ae302195d2c"
};

// Inicializa Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// Elementos
const loginContainer = document.getElementById("login-container");
const appContainer = document.getElementById("app-container");

const loginEmail = document.getElementById("login-email");
const loginPassword = document.getElementById("login-password");
const loginBtn = document.getElementById("login-btn");

const signupEmail = document.getElementById("signup-email");
const signupPassword = document.getElementById("signup-password");
const signupBtn = document.getElementById("signup-btn");

const valorFolhaInput = document.getElementById("valor-folha");
const valorDeixadoInput = document.getElementById("valor-deixado");
const resultadoSobraFalta = document.getElementById("resultado-sobra-falta");
const gerarRelatorioBtn = document.getElementById("gerar-relatorio-btn");
const listaRelatorios = document.getElementById("lista-relatorios");
const logoutBtn = document.getElementById("logout-btn");

// Login
loginBtn.addEventListener("click", () => {
    auth.signInWithEmailAndPassword(loginEmail.value, loginPassword.value)
    .catch(err => alert(err.message));
});

// Criar conta
signupBtn.addEventListener("click", () => {
    auth.createUserWithEmailAndPassword(signupEmail.value, signupPassword.value)
    .catch(err => alert(err.message));
});

// Logout
logoutBtn.addEventListener("click", () => {
    auth.signOut();
});

// Cálculo automático sobra/falta
[valorFolhaInput, valorDeixadoInput].forEach(input => {
    input.addEventListener("input", () => {
        const valorFolha = parseFloat(valorFolhaInput.value) || 0;
        const valorDeixado = parseFloat(valorDeixadoInput.value) || 0;
        resultadoSobraFalta.textContent = "Sobra/Falta: " + (valorFolha - valorDeixado).toFixed(2);
    });
});

// Gerar relatório
gerarRelatorioBtn.addEventListener("click", () => {
    const valorFolha = parseFloat(valorFolhaInput.value) || 0;
    const valorDeixado = parseFloat(valorDeixadoInput.value) || 0;
    const observacoes = document.getElementById("observacoes").value;

    db.collection("relatorios").add({
        valorFolha,
        valorDeixado,
        sobraFalta: valorFolha - valorDeixado,
        observacoes,
        data: new Date(),
        usuario: auth.currentUser.email
    }).then(() => {
        alert("Relatório gerado!");
        carregarRelatorios();
    });
});

// Carregar relatórios
function carregarRelatorios() {
    listaRelatorios.innerHTML = "";
    db.collection("relatorios")
      .where("usuario", "==", auth.currentUser.email)
      .orderBy("data", "desc")
      .get()
      .then(snapshot => {
        snapshot.forEach(doc => {
            const li = document.createElement("li");
            const dados = doc.data();
            li.textContent = `${dados.data.toDate().toLocaleString()} - Sobra/Falta: ${dados.sobraFalta.toFixed(2)}`;
            listaRelatorios.appendChild(li);
        });
      });
}

// Alterar tela ao logar/deslogar
auth.onAuthStateChanged(user => {
    if (user) {
        loginContainer.style.display = "none";
        appContainer.style.display = "block";
        carregarRelatorios();
    } else {
        loginContainer.style.display = "block";
        appContainer.style.display = "none";
    }
});
