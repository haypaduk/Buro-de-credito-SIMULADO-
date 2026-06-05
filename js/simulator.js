// Elementos DOM
const montoInput = document.getElementById('montoCredito');
const plazoBtns = document.querySelectorAll('.plazo-btn');
const rateRadios = document.querySelectorAll('input[name="tasaGroup"]');
const rateOptionsDivs = document.querySelectorAll('.rate-option');
const mensualidadSpan = document.getElementById('mensualidadMostrada');
const montoFinalSpan = document.getElementById('montoFinalMostrado');
const tasaMostradaSpan = document.getElementById('tasaMostrada');
const plazoMostradoSpan = document.getElementById('plazoMostrado');
const tbodyPagos = document.getElementById('tbodyPagos');
const btnLimpiar = document.getElementById('btnLimpiar');
const btnImprimir = document.getElementById('btnImprimir');
const btn100 = document.getElementById('btn100');
const btn80 = document.getElementById('btn80');
const btn60 = document.getElementById('btn60');
const verDetalleLink = document.getElementById('verDetalleLink');
const tablaWrapper = document.getElementById('tablaAmortizacionWrapper');

// Elementos de vista impresión
const fechaEl = document.getElementById('fechaElaboracion');
const printMonto = document.getElementById('printMonto');
const printTasa = document.getElementById('printTasa');
const printPagoMensual = document.getElementById('printPagoMensual');
const printCat = document.getElementById('printCat');
const printTbody = document.getElementById('printTbody');

// Estado
let currentPlazo = 24;
let currentTasa = 23;
let currentMontoOriginal = 10000;
let currentPorcentaje = 100;
let currentTabla = [];

// Formatear fecha
function formatearFecha() {
    const hoy = new Date();
    const dia = String(hoy.getDate()).padStart(2, '0');
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const año = hoy.getFullYear();
    return `${dia}/${mes}/${año}`;
}
fechaEl.innerText = formatearFecha();

// Función para recalcular y actualizar todo
function actualizarSimulacion() {
    let montoBase = parseFloat(montoInput.value);
    if (isNaN(montoBase) || montoBase < 1000) montoBase = 5000;
    if (montoBase > 2000000) montoBase = 2000000;
    montoInput.value = montoBase.toFixed(0);
    currentMontoOriginal = montoBase;
    
    let factor = currentPorcentaje / 100;
    let montoFinanciar = currentMontoOriginal * factor;
    if (montoFinanciar < 500) montoFinanciar = 500;
    
    const tasaMensual = (currentTasa / 100) / 12;
    const plazo = currentPlazo;
    
    let pagoMensualSinIVA = 0;
    if (tasaMensual > 0 && plazo > 0) {
        const factorAnu = Math.pow(1 + tasaMensual, plazo);
        pagoMensualSinIVA = montoFinanciar * (tasaMensual * factorAnu) / (factorAnu - 1);
    } else {
        pagoMensualSinIVA = montoFinanciar / plazo;
    }
    if (isNaN(pagoMensualSinIVA)) pagoMensualSinIVA = 0;
    
    let saldo = montoFinanciar;
    let tabla = [];
    
    for (let mes = 1; mes <= plazo; mes++) {
        let interesPeriodo = saldo * tasaMensual;
        let ivaInteres = interesPeriodo * 0.16;
        let pagoCapital = pagoMensualSinIVA - interesPeriodo;
        if (mes === plazo) pagoCapital = saldo;
        if (pagoCapital > saldo) pagoCapital = saldo;
        let nuevoSaldo = saldo - pagoCapital;
        if (nuevoSaldo < 0) nuevoSaldo = 0;
        let pagoTotalConIVA = pagoMensualSinIVA + ivaInteres;
        
        if (mes === plazo) {
            let lastInteres = saldo * tasaMensual;
            let lastIva = lastInteres * 0.16;
            let lastPagoCapital = saldo;
            let lastPagoTotal = lastPagoCapital + lastInteres + lastIva;
            pagoTotalConIVA = lastPagoTotal;
            pagoMensualSinIVA = lastPagoCapital + lastInteres;
            pagoCapital = lastPagoCapital;
            interesPeriodo = lastInteres;
            ivaInteres = lastIva;
            nuevoSaldo = 0;
        }
        
        tabla.push({
            mes: mes,
            saldoInicial: saldo,
            pagoCapital: pagoCapital,
            interes: interesPeriodo,
            ivaInteres: ivaInteres,
            pagoSinIVA: pagoMensualSinIVA,
            pagoTotal: pagoTotalConIVA,
            prepago: 0
        });
        saldo = nuevoSaldo;
        if (saldo <= 0.01) break;
    }
    
    currentTabla = tabla;
    
    let pagoMensualAprox = tabla.length > 0 ? tabla[0].pagoTotal : 0;
    pagoMensualAprox = Math.round(pagoMensualAprox * 100) / 100;
    
    mensualidadSpan.innerText = `$${pagoMensualAprox.toFixed(2)}`;
    montoFinalSpan.innerText = `$${montoFinanciar.toFixed(2)}`;
    tasaMostradaSpan.innerText = `${currentTasa}%`;
    plazoMostradoSpan.innerText = `${currentPlazo}`;
    
    // Llenar tabla pantalla
    tbodyPagos.innerHTML = '';
    for (let row of tabla) {
        let tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${row.mes}</td>
            <td>$${row.saldoInicial.toFixed(2)}</td>
            <td>$${row.pagoCapital.toFixed(2)}</td>
            <td>$${row.interes.toFixed(2)}</td>
            <td>$${row.ivaInteres.toFixed(2)}</td>
            <td>$${row.pagoSinIVA.toFixed(2)}</td>
            <td>$${row.pagoTotal.toFixed(2)}</td>
            <td>$0.00</td>
        `;
        tbodyPagos.appendChild(tr);
    }
    
    // Actualizar vista de impresión
    actualizarVistaImpresion(montoFinanciar);
}

function actualizarVistaImpresion(montoFinanciar) {
    // Monto
    printMonto.innerText = `$${montoFinanciar.toFixed(2)}`;
    // Tasa
    printTasa.innerText = `${currentTasa}%`;
    // Pago mensual
    let pagoMensual = currentTabla.length > 0 ? currentTabla[0].pagoTotal : 0;
    printPagoMensual.innerText = `${currentPlazo} pagos de $${pagoMensual.toFixed(2)}`;
    // CAT (simulado)
    let catValor = (currentTasa * 1.113).toFixed(1);
    printCat.innerText = `${catValor}% sin IVA`;
    
    // Llenar tabla impresión
    printTbody.innerHTML = '';
    for (let row of currentTabla) {
        let tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${row.mes}</td>
            <td>$${row.saldoInicial.toFixed(2)}</td>
            <td>$${row.pagoCapital.toFixed(2)}</td>
            <td>$${row.interes.toFixed(2)}</td>
            <td>$${row.ivaInteres.toFixed(2)}</td>
            <td>$${row.pagoSinIVA.toFixed(2)}</td>
            <td>$${row.pagoTotal.toFixed(2)}</td>
            <td>$0.00</td>
        `;
        printTbody.appendChild(tr);
    }
}

function setPorcentaje(porc) {
    currentPorcentaje = porc;
    
    const btns = {100: btn100, 80: btn80, 60: btn60};
    for (let [p, btn] of Object.entries(btns)) {
        if (parseInt(p) === porc) {
            btn.classList.remove('outline');
            btn.classList.add('btn-cotizar');
        } else {
            btn.classList.remove('btn-cotizar');
            btn.classList.add('outline');
        }
    }
    actualizarSimulacion();
}

// Event listeners de plazos
plazoBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        plazoBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentPlazo = parseInt(btn.getAttribute('data-plazo'));
        actualizarSimulacion();
    });
});

function actualizarTasaDesdeRadio() {
    let selectedValue = null;
    for(let radio of rateRadios) {
        if(radio.checked) {
            selectedValue = parseInt(radio.value);
            break;
        }
    }
    if(selectedValue) {
        currentTasa = selectedValue;
        rateOptionsDivs.forEach(div => {
            let val = parseInt(div.getAttribute('data-rate'));
            if(val === currentTasa) {
                div.classList.add('selected');
            } else {
                div.classList.remove('selected');
            }
        });
        actualizarSimulacion();
    }
}

rateRadios.forEach(radio => {
    radio.addEventListener('change', actualizarTasaDesdeRadio);
});

rateOptionsDivs.forEach(div => {
    div.addEventListener('click', () => {
        let rateVal = parseInt(div.getAttribute('data-rate'));
        if(rateVal) {
            for(let r of rateRadios) {
                if(parseInt(r.value) === rateVal) {
                    r.checked = true;
                    break;
                }
            }
            actualizarTasaDesdeRadio();
        }
    });
});

btn100.addEventListener('click', () => setPorcentaje(100));
btn80.addEventListener('click', () => setPorcentaje(80));
btn60.addEventListener('click', () => setPorcentaje(60));

btnLimpiar.addEventListener('click', () => {
    montoInput.value = "10000";
    currentMontoOriginal = 10000;
    plazoBtns.forEach(btn => {
        btn.classList.remove('active');
        if(btn.getAttribute('data-plazo') === '24') btn.classList.add('active');
    });
    currentPlazo = 24;
    for(let r of rateRadios) {
        if(r.value === '23') r.checked = true;
    }
    actualizarTasaDesdeRadio();
    setPorcentaje(100);
    montoInput.value = "10000";
    actualizarSimulacion();
});

// IMPRIMIR / PDF
btnImprimir.addEventListener('click', () => {
    window.print();
});

let tablaVisible = true;
verDetalleLink.addEventListener('click', (e) => {
    e.preventDefault();
    if(tablaVisible) {
        tablaWrapper.style.display = 'none';
        verDetalleLink.innerHTML = '<i class="fas fa-table-list"></i> Ver detalle de pagos ▼';
        tablaVisible = false;
    } else {
        tablaWrapper.style.display = 'block';
        verDetalleLink.innerHTML = '<i class="fas fa-table-list"></i> Ocultar detalle de pagos ▲';
        tablaVisible = true;
    }
});

montoInput.addEventListener('input', () => {
    let val = parseFloat(montoInput.value);
    if(isNaN(val)) val = 5000;
    if(val < 500) val = 500;
    montoInput.value = val;
    currentMontoOriginal = val;
    actualizarSimulacion();
});

// Inicializar
actualizarTasaDesdeRadio();
setPorcentaje(100);
actualizarSimulacion();
tablaWrapper.style.display = 'block';