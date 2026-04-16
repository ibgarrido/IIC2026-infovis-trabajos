const SVG1 = d3.select("#vis-1").append("svg");
const SVG2 = d3.select("#vis-2").append("svg");
const PLANETAS = "https://gist.githubusercontent.com/Hernan4444/c3c1951d161fec6eea6cc70c9b06b597/raw/aa18adad0e830ba422446411691bd148131c6c2a/planetas.json"

const CATEGORIAS_POR_PLANETA = {
    'Mercury': "DemoranPoco", 'Venus': "DemoranPoco", 'Earth': "DemoranPoco",
    'Mars': "DemoranPoco", 'Jupiter': "DemoranPoco", 'Saturn': "DemoranMucho",
    'Uranus': "DemoranMucho", 'Neptune': "DemoranMucho", 'Pluto': "DemoranMucho"
}

// Editar tamaños como estime conveniente
const WIDTH_VIS_1 = 1300;
const HEIGHT_VIS_1 = 800;

const WIDTH_VIS_2 = 1300;
const HEIGHT_VIS_2 = 800;

SVG1.attr("width", WIDTH_VIS_1).attr("height", HEIGHT_VIS_1);
SVG2.attr("width", WIDTH_VIS_2).attr("height", HEIGHT_VIS_2);

// Funciones para ordenar array de datos (parte visualizacion 2)

function ordenarPorNombre(datos) {
    return datos.sort((a, b) => a.name.localeCompare(b.name));
}

function ordenarPorAlbedo(datos) {
    const datosClonados = [...datos];

    return datosClonados.sort((a, b) => b.albedo - a.albedo);
}


// CREAR SISTEMA SOLAR
crearSistemaSolar();

function crearSistemaSolar() {


    /*
    Esta función utiliza el dataset indicado en PLANETAS para crear el
    sistema solar.
    En esta están todos los planetas, pero no está el sol. Este último
    debe ser dibujado manualmente. El resto se debe dibujar aplicando datajoin 
    */
   // Primero debemos recuperar los datos de modo que podamos trabajarlos.
   d3.json(PLANETAS).then(d => {
    const diccPlanetas = d.map(item => ({
        planet: item.planet,
        mass: +item.mass,
        diameter: +item.diameter,
        density: +item.density,
        gravity: +item.gravity,
        distance_from_sun: +item.distance_from_sun,
        mean_temperature: +item.mean_temperature,
    }));

    console.log(diccPlanetas);
    
    const margen = 20; 
    const distanciaMaxima = d3.max(diccPlanetas, d => d.distance_from_sun);
    const numPlanetas = diccPlanetas.length;

    // Calcula el rango de la escala de distancias
    const rangoDistancias = WIDTH_VIS_1 - (numPlanetas - 1) * margen;

    // escala logarítmica para las distancias desde el Sol
    const escalaDistancias = d3.scaleLog()
        .domain([35, distanciaMaxima]) 
        .range([0, rangoDistancias]);

    //  escala lineal para el radio de los planetas
    const diametroMaximo = d3.max(diccPlanetas, d => d.diameter);
    const margenDiametro = 20; // Ajusta el margen según tus preferencias
    const escalaRadios = d3.scaleLinear()
        .domain([0, diametroMaximo])
        .range([30, 40 + margenDiametro]);

    // Calcula la temperatura mínima y máxima
    const temperatura_minima = d3.min(diccPlanetas, d => d.mean_temperature);
    const temperatura_maxima = d3.max(diccPlanetas, d => d.mean_temperature);
    //console.log(temperatura_maxima);

    // Escala de colores divergentes para las temperaturas
    const escalaColores = d3.scaleDiverging(t => d3.interpolateRdBu(1 - t))
        .domain([temperatura_minima, 0, temperatura_maxima]);

    /*CREAMOS 2 CONTENEDORES. COMPLEMENTOSPLANETAS QUE CONTIENE ELEMENTOS ESTATICOS DE LOS PLANETAS (SOL, NOMBRES, ELIPSES)
    Y SISTEMASOLAR, QUE CONTIENE LOS ELEMENTOS DINAMICOS POR CRITERIO DE CATEGORIA ()*/

    const complementoPlanetas = SVG1.selectAll("g.complemento-planet") // Contenedor 1 
        .data(diccPlanetas)
        .enter()
        .append("g")
        .attr("class", "complemento-planet");
    
    complementoPlanetas.append("ellipse")
        .attr("cx", 0) // Centro en (0, HEIGHT_VIS_1 / 2)
        .attr("cy", HEIGHT_VIS_1 / 2)
        .attr("rx", d => escalaDistancias(d.distance_from_sun)) 
        .attr("ry", 500) 
        .attr("fill", "none") 
        .attr("stroke", "grey");


    complementoPlanetas.append("circle")
        .attr("class", "sun")
        .attr("cx", 0)
        .attr("cy", HEIGHT_VIS_1 / 2) 
        .attr("r", 70) 
        .attr("title", "Sun")
        .attr("fill",  "rgb(255, 140, 0)"); // Color naranja para el sol

        // Texto del nombre del planeta
    complementoPlanetas.append("text") 
        .attr("class", "nombre-planeta")
        .attr("x", d => escalaDistancias(d.distance_from_sun)) 
        .attr("y", d => HEIGHT_VIS_1 / 2 + escalaRadios(d.diameter) + 20)
        .attr("text-anchor", "middle") 
        .attr("fill", "white")
        .text(d => d.planet); 
    
    const sistemaSolar = SVG1.append("g") // Contenedor de planetas y elementos dinamicos
        .selectAll("circle.planet")
        .data(diccPlanetas) 
        .enter()
        .append("circle")
        .attr("class", d => `planet ${CATEGORIAS_POR_PLANETA[d.planet]}`)
        .attr("cx", d => escalaDistancias(d.distance_from_sun))
        .attr("cy", HEIGHT_VIS_1 / 2) // Posición vertical constante
        .attr("r", d => escalaRadios(d.diameter)) 
        .attr("title", d => d.planet)
        .attr("fill", d => escalaColores(d.mean_temperature))
        // Configuramos el evento para el click
        .on("click", (evento, dato_evento) => {
            const categoria = CATEGORIAS_POR_PLANETA[dato_evento.planet];
            preprocesarSatelites(categoria, false);
    
            // Remover cualquier resaltado previo
            sistemaSolar.attr("stroke", null);
    
            // Resaltar los planetas de la misma categoría
            sistemaSolar
                .filter(`.${CATEGORIAS_POR_PLANETA[dato_evento.planet]}`)
                .attr("stroke", "white")
                .attr("stroke-width", 6);
    
            // Desactivar el resaltado de la otra categoría
            sistemaSolar
                .filter(`.${categoria === "DemoranPoco" ? "DemoranMucho" : "DemoranPoco"}`)
                .attr("stroke", null);    
            });
            const infoPlaneta = d3.select("body")
            .append("div")
            .attr("class", "info-planeta")
            .style("display", "none");
          
        // ...
        
        // TOOL TIP  (INFORMACION DE PLANETAS) SOURCE: ESTRUCTURA DE CODIGO VISTO EN CLASES + CHATGPT
        sistemaSolar.on("mouseover", (evento, dato_evento) => {
        const { planet, distance_from_sun, diameter, mean_temperature } = dato_evento;
        const [x, y] = [escalaDistancias(distance_from_sun), HEIGHT_VIS_1 / 2];
        
        infoPlaneta.style("left", x + "px") // DISPLAY POR CHATGPT
            .style("top", y + "px")
            .style("display", "block")
            .style("font-size", "12px")
            .html(`
            <strong>Planeta: </strong>${planet}<br>
            <strong>Distancia al Sol: </strong>${distance_from_sun} millones de kilómetros<br>
            <strong>Diametro: </strong>${diameter} kilómetros<br>
            <strong>Temperatura Promedio: </strong>${mean_temperature} °C
            `);
            });
        
        sistemaSolar.on("mouseout", () => {
        infoPlaneta.style("display", "none");
          });

        // BOTONES 26 years
        // referencia de los botones HTML
        const buttonDemoranPoco = document.getElementById("showCat2");
        const buttonDemoranMucho = document.getElementById("showCat1");

        // Agrega manejadores de eventos click a los botones
        buttonDemoranPoco.addEventListener("click", function() { //SOURCE DE LA ESTRUCTURA DEL BOTON (NO DE LA LOGICA): chatgpt.
            // Llama a la función preprocesarSatelites con la categoría DemoranPoco
            preprocesarSatelites("DemoranPoco", false);
            // Remover cualquier resaltado previo
            sistemaSolar.attr("stroke", null);

            // Resaltar los planetas de la misma categoría
            sistemaSolar
                .filter(".DemoranPoco")
                .attr("stroke", "white")
                .attr("stroke-width", 6);
            
            // Desactivar el resaltado de la otra categoría
            sistemaSolar
                .filter(".DemoranMucho")
                .attr("stroke", null);    
        });

        buttonDemoranMucho.addEventListener("click", function() { //SOURCE DE LA ESTRUCTURA DEL BOTON (NO DE LA LOGICA): chatgpt.
            // Llama a la función preprocesarSatelites con la categoría DemoranMucho
            preprocesarSatelites("DemoranMucho", false);
            // Remover cualquier resaltado previo
            sistemaSolar.attr("stroke", null);

            // Resaltar los planetas de la misma categoría
            sistemaSolar
                .filter(".DemoranMucho")
                .attr("stroke", "white")
                .attr("stroke-width", 6);
            
            // Desactivar el resaltado de la otra categoría
            sistemaSolar
                .filter(".DemoranPoco")
                .attr("stroke", null);    
        });
    
        
    
    });

    /* 
    Cada vez que se haga click en un planeta. Debes llamar a
    preprocesarSatelites(categoria, false) donde "categoria" 
    el valor indicado en la constante CATEGORIAS_POR_PLANETA
    según el planeta seleccionado.
    Esta función se encargará de llamar a crearSatelites(...)
    */
}

/* PARTE 2 - CREAR SATELITES */
// Tomamos las referencias de los botones en el HTML

function crearSatelites(dataset, categoria, filtrar_dataset, ordenar_dataset) {
    SVG2.selectAll("*").remove(); // Removemos todo lo que estaba antes



    
    // 1. Actualizo nombre de un H4 para saber qué hacer con el dataset
    let texto = `Categoria: ${categoria} - Filtrar: ${filtrar_dataset} - Orden: ${ordenar_dataset}`
    d3.selectAll("#selected").text(texto)

    // 2. Nos quedamos con los satelites asociados a la categoría seleccionada
    console.log(categoria)
    let datos = dataset.filter(d => CATEGORIAS_POR_PLANETA[d.planet] == categoria)
    //console.log(datos) //total de satelites por categoria 'DemoranMucho' o 'DemoranPoco'



    // 3. Filtrar, cuando corresponde, por magnitud
    // Completar aqui
    if (filtrar_dataset == true){
        datos = datos.filter(d => d.radius >= 100);
        console.log(datos.filter(d => d.radius > 100));
    }
    

    // 4. Quedarnos con solo 30 satelites. No editar esta línea
    datos = datos.slice(0, 30);
    //console.log(datos)

    // 5. Ordenar, según corresponda, los 30 satelites. Completar aquí 
   // CRITERIO:  (NOMBRE o ALBEDO)
    if (ordenar_dataset == 'alfabético'){
        datos = ordenarPorNombre(datos);
        console.log(ordenarPorNombre(datos));
    }
    else if (ordenar_dataset == 'albedo'){
        datos = ordenarPorAlbedo(datos)
        console.log(ordenarPorAlbedo(datos));
    }
    else if(ordenar_dataset = 'porDefecto') {
    }

    

    // 6. Confeccionar la visualización
    
        // Escala lineal para el radio de los satélites
    const escalaRadioSatelites = d3.scaleLinear()
        .domain([d3.min(datos, d => d.radius), d3.max(datos, d => d.radius)])
        .range([5, 20]); 

    // escala de colores cabeza satelite (POR MAGNITUD)
    const colorScale = d3.scaleLinear()
        .domain([d3.min(datos, d => d.magnitude), d3.max(datos, d => d.magnitude)])
        .range(["white", "yellow"])

    //Escala de separacion de brazos (ALBEDO)
    const albedoScale = d3.scaleLinear()
        .domain([d3.min(datos, d => d.albedo), d3.max(datos, d => d.albedo)])
        .range([30, 45])

    // Diccionario que permite fijar colores a los satelites por planetas
    const coloresPorPlaneta = {
        Mercury: "pink",
        Venus: "lightpink",
        Earth: "hotpink",
        Mars: "deeppink",
        Jupiter: "mediumorchid",
        Saturn: "darkorchid",
        Uranus: "rebeccapurple",
        Neptune: "blueviolet",
        Pluto: "purple",
      };


    const gruposSatelites = SVG2.selectAll("g.satelite")
    .data(datos)
    .enter()
    .append("g")
    .attr("class", "satelite")
    .attr("transform", "translate(0, 0)"); // para fijar animacion que parte desde el origen

    // Generamos la animacion con transition
    gruposSatelites.transition()
    .duration(1500) 
    .attr("transform", (d, i) => `translate(${(i % 5) * 250 + 100}, ${Math.floor(i / 5) * 120 + 70})`); // SOURCE: CHATGPT

    // Brazos
    gruposSatelites.append("ellipse")
    .attr("cx", 0) // Centro en el eje x
    .attr("cy", 5) // Centro en el eje y (Parte de referencia para las otras partes del cuerpo)
    .attr("rx", d => albedoScale(d.albedo)) 
    .attr("ry", 20) 
    .attr("fill", "none") 
    .attr("stroke",d => coloresPorPlaneta[d.planet])
    .attr("stroke-width", 4);


    // BONUS ELIPSE
    // Agregamos un rectangulo negro que oculta la mitad superior de las elipses
    gruposSatelites.append("rect")
    .attr("x", -50) 
    .attr("y", -25) 
    .attr("width", 110) 
    .attr("height",30) 
    .attr("fill", "rgb(15, 15, 15)"); // Color del fondo definido en Style.cc 

    // Mano izquierda
    gruposSatelites.append("circle")
    .attr("cx", d => -albedoScale(d.albedo) - 4,5)  // distancia escalada con albedo
    .attr("cy", 5) 
    .attr("r", 9) 
    .attr("fill", d => coloresPorPlaneta[d.planet])
    .attr("stroke-width", 4);

    // Mano derecha
    gruposSatelites.append("circle")
    .attr("cx", d => albedoScale(d.albedo) + 4,5 )  // distancia escalada con albedo
    .attr("cy", 5) 
    .attr("r", 9)
    .attr("fill", d => coloresPorPlaneta[d.planet])
    .attr("stroke-width", 4);

    // CABEZA
    gruposSatelites.append("circle")
    .attr("cx", 0)
    .attr("cy", 0)
    .attr("r", d => escalaRadioSatelites(d.radius))
    .attr("fill", d => colorScale(d.magnitude));

    // TRONCO
    gruposSatelites.append("rect")
    .attr("x", -5)
    .attr("y", d => escalaRadioSatelites(d.radius)-0,5)
    .attr("width", 10)
    .attr("height", 45  ) 
    .attr("fill", d => coloresPorPlaneta[d.planet]); 
    

    // Agregar nombres de satélites
    gruposSatelites.append("text")
    .attr("x", 0)
    .attr("y", d => -40)
    .attr("text-anchor", "middle")
    .attr("fill", d => coloresPorPlaneta[d.planet])
    .text(d => d.name);


    // SOURCE: Codigo base de clase + chatGPT + modificaciones propias.
    const info_satelites = d3.select("#info-satelite"); // Selecciona el elemento del tooltip

    gruposSatelites
    .on('mouseover', function (evento, dato_evento) {
    // Al señalar con el cursor, agrega la clase .hovered al grupo actual
    d3.select(this).classed('hovered', false);

    // Remueve la clase .hovered de todos los demás satélites para que se vuelvan opacos
    d3.selectAll('g.satelite').filter(d => d !== this.__data__).classed('hovered', true);

    // Muestra el tooltip
    const { name, planet, magnitude, albedo, radius } = dato_evento;
    const [x, y] = [evento.pageX, evento.pageY]; // Posición del cursor

    // Actualiza el contenido y la posición del tooltip
    info_satelites.html(`
      <strong>Nombre: </strong>${name}<br>
      <strong>Planeta: </strong>${planet}<br>
      <strong>Magnitud: </strong>${magnitude}<br>
      <strong>Albedo: </strong>${albedo}<br>
      <strong>Radio: </strong>${radius}<br>
    `)
      .style("left", x + "px")
      .style("top", y + "px")
      .style("display", "block");
  })
  .on('mouseout', function () {
    // Al retirar el cursor, elimina la clase .hovered del grupo actual y de los demas
    d3.select(this).classed('hovered', false);
    d3.selectAll('g.satelite').filter(d => d !== this.__data__).classed('hovered', false);

    // Oculta el tooltip
    info_satelites.style("display", "none");
  });

  

  



}

