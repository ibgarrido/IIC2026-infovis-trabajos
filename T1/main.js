const DATABASE_1910 = "https://gist.githubusercontent.com/Hernan4444/4d8ee655bdfe36bc682b009151f33156/raw/a7b6b28ea23091a077d49fa4b0cd37f983a7ff07/catholic_population_1910.json"
const DATABASE_2010 = "https://gist.githubusercontent.com/Hernan4444/4d8ee655bdfe36bc682b009151f33156/raw/a7b6b28ea23091a077d49fa4b0cd37f983a7ff07/catholic_population_2010.csv"

// COMPLETAR CON CÓDIGO JS y D3.JS NECESARIO

const WIDTH = 800;
const HEIGHT = 600;

const svg = d3.select("#vis")
    .attr("width", WIDTH)
    .attr("height", HEIGHT);




const margen = { izquierda: 50, derecho: 50, arriba: 30, abajo: 30 };


function graficarTarea(datos1910, datos2010) {

  // Primero combinamos los dos diccionarios, de modo de generar una Llave 'Population1910' y otra 'population2010' (SOURCE: CHATGPT)
  const datosCombinados = datos1910.map(item1910 => {
    const poblacion1910 = item1910.population;
    const poblacion2010 = datos2010.find(item2010 => item2010.name === item1910.name)?.population || 'N/A';
    return {
      id: item1910.id,
      name: item1910.name,
      population1910: poblacion1910,
      population2010: poblacion2010
    };
  });

  // Crear una escala lineal para el eje Y (Codigo ayudantia 2)
  const escalaY = d3.scaleLinear()
    .domain([0, d3.max([...datos1910, ...datos2010], d => d.population)]) // Ajusta el dominio según tus datos
    .nice()
    .range([HEIGHT - margen.abajo, margen.arriba]);


  // Definir una escala de colores (By CHATGPT)
  const colores = d3.scaleOrdinal(d3.schemeCategory10)

 // Creamos las lineas verticales 
 // Definimos un ancho estandar para todas las lineas
  const anchos = {
  'Europe': 3, 
  'Latin America / Caribben': 3, 
  'Sub-Saharan Africa': 3, 
  'Asia-Pacific': 3, 
  'North America': 3, 
  'Middle East-North Africa': 3
  };

  // Codigo ejemplo clases adaptado a rectas
  const lineas = svg.selectAll("line")
    .data(datosCombinados)
    .enter()
    .append("line")
    .attr("x1", margen.izquierda) 
    .attr("y1", d => escalaY(+d.population1910))
    .attr("x2", WIDTH - margen.derecho)
    .attr("y2", d => escalaY(+d.population2010))
    .attr("stroke",d => colores(d.name))
    .attr("title", d => `País: ${d.name}`) // BONUS.
    .attr("stroke-width",d => anchos[d.name]);
  
  lineas.append("title")
  .text(d => `País: ${d.name}`);

  // Agregamos circunferencias (Codigo adaptado del anterior)
  const circulosleft = svg.selectAll("circle.fin")
    .data(datosCombinados)
    .enter()
    .append("circle")
    .attr("cx", margen.izquierda)
    .attr("cy",d => escalaY(+d.population1910))
    .attr("r", 10) // Radio de la circunferencia
    .style("fill", d => colores(d.name))
    .attr("stroke-width", 1) // Ancho del borde
    .attr("stroke", "black") // COLOr borde


  const circulosright = svg.selectAll("circle.fin")
    .data(datosCombinados)
    .enter()
    .append("circle")
    .attr("cx", WIDTH - margen.derecho)
    .attr("cy", d => escalaY(+d.population2010))
    .attr("r", 10) // Radio de la circunferencia
    .style("fill", d => colores(d.name))
    .attr("stroke-width", 1) // Ancho del borde
    .attr("stroke", "black")

  // Agregar ejes Y

  svg.append("g")
    .attr("class", "eje-y")
    .attr("transform", `translate(${margen.izquierda}, 0)`)
    .call(d3.axisLeft(escalaY));

  svg.append("g")
    .attr("class", "eje-y")
    .attr("transform", `translate(${WIDTH - margen.izquierda}, 0)`)
    .call(d3.axisRight(escalaY));

  // Agregar 1910 y 2010 sobre los ejes Y
  svg.append("text")
    .text("1910")
    .attr("x", margen.izquierda - 10)
    .attr("y", margen.arriba - 10)
    .attr("text-anchor", "end")
    .style("font-weight", "bold");

  svg.append("text")
    .text("2010")
    .attr("x", WIDTH - margen.derecho + 10)
    .attr("y", margen.arriba - 10)
    .style("font-weight", "bold");

}


d3.json(DATABASE_1910).then(datosjson => {
  d3.csv(DATABASE_2010).then(datoscsv => {
    graficarTarea(datosjson, datoscsv)
  })
})

    





