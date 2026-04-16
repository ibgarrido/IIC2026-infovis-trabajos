// main.js
const SVG1 = d3.select("#vis-1").append("svg"); //WORLD MAP
const SVG2 = d3.select("#vis-2").append("svg"); // visual Comparative with nodes


// world map
const WIDTH_VIS_1 = 1300;
const HEIGHT_VIS_1 = 900;

// nodes plot
const WIDTH_VIS_2 = 1200;
const HEIGHT_VIS_2 = 1050;



SVG1.attr("width", WIDTH_VIS_1).attr("height", HEIGHT_VIS_1);
SVG2.attr("width", WIDTH_VIS_2).attr("height", HEIGHT_VIS_2);





//Initial data processing


Promise.all([
    d3.json("/data/graduates_field.json"),
    d3.json("/data/graduates_level.json"),
    d3.json("/data/graduates_privatePublic.json")
  ]).then(function(data) {
    const graduatesFieldData = data[0];
    const levelGraduatesData = data[1];
    const graduatesInstitutionData = data[2];

    //console.log(graduatesFieldData);
    //console.log(levelGraduatesData);
    //console.log(graduatesInstitutionData);
    // Fixing intial values for the variables.
    let SelectedCategory = "porDefecto";
    let SelectedYear = "porDefecto";
    let SelectedGender = "porDefecto";


    draw(graduatesFieldData); //default draw 


    const categoryDropdown = document.getElementById("by-category");
    const yearDropdown = document.getElementById("by-year");
    const genderDropdown = document.getElementById("by-gender");

    // Add event listener for the change event
    const limpiarButton = document.getElementById('Limpiar');

// Add click event listener to the button
    limpiarButton.addEventListener('click', function() {
    // Select and remove content within "g.maleFemaleNode"
    SVG2.selectAll("g.maleFemaleNode").remove();

    // Redraw the data
    draw(graduatesFieldData);
    // Set selected options to their default values
    document.getElementById('by-category').value = 'porDefecto';
    document.getElementById('by-year').value = 'porDefecto';
    document.getElementById('by-gender').value = '';
    document.getElementById('categoryHeader').textContent = `Filtrado por: Default Category`;
  });
    
    
    categoryDropdown.addEventListener("change", function() {
        // Get the selected value
        SelectedCategory = this.value;
        
        // Use the selected value as needed
        //console.log("Selected category:", SelectedCategory);

        if (SelectedCategory === "Field") {
          // Update the header text for the selected category
          document.getElementById('categoryHeader').textContent = `Filtrado por: Field`;
      
          // Call the draw function for 'Field'
          drawbyField(SelectedYear, graduatesFieldData, SelectedGender);
        } else if (SelectedCategory === "Level") {
          // Update the header text for the selected category
          document.getElementById('categoryHeader').textContent = `Filtrado por: Level`;
      
          // Call the draw function for 'Level'
          drawByLevel(SelectedYear, levelGraduatesData, SelectedGender);
        } else if (SelectedCategory === "Institution") {
          // Update the header text for the selected category
          document.getElementById('categoryHeader').textContent = `Filtrado por: Institution`;
      
          // Call the draw function for 'Institution'
          drawbyInstitutionType(SelectedYear, graduatesInstitutionData, SelectedGender);
        }
    });

    // Selected Year as Int
    yearDropdown.addEventListener("change", function() {
      // Get the selected values
      SelectedYear = parseInt(this.value, 10);
      //console.log("Selected year:", SelectedYear);

    });

    // Selected Gender as Str
    genderDropdown.addEventListener("change", function() {
      // Get the selected values
      SelectedGender = this.value;
      SelectedCategory = categoryDropdown.value; // Assuming categoryDropdown is accessible

      //console.log("Selected Gender:",SelectedGender);
      
  
      // Use the selected values to call the draw function based on the selected category
      if (SelectedCategory === "Field") {
        //console.log('selected Field', SelectedCategory);
          drawbyField(SelectedYear, graduatesFieldData, SelectedGender);
      } else if (SelectedCategory === "Level") {
        //console.log('Selected Level',SelectedCategory);
          drawByLevel( SelectedYear, levelGraduatesData, SelectedGender);
      } else if (SelectedCategory === "Institution") {
        //console.log('Selected Institution', SelectedCategory);
        drawbyInstitutionType( SelectedYear, graduatesInstitutionData, SelectedGender);
      }
  });
});

/* FUNCTION FOR VISUALIZATION 2*/
// Draw is the based function (show Default information)
  function draw(data) {
    SVG2.selectAll("*").remove()
    createWorldMap(data);
    data = [...new Set(data.map(d => d.Country))];



  
    const maleFemaleNode = SVG2.selectAll("g.maleFemaleNode")

      .data(data)
      .enter()
      .append("g")
      .attr("class", "Nodes")
      .attr("transform", (d, i) => `translate(${(i % 5) * 250 + 100}, ${Math.floor(i / 5) * 120 + 30})`);

        // union line
      maleFemaleNode.append("line")
        .attr("x1", -10 - 4.5)
        .attr("y1", 5)
        .attr("x2", 10 + 4.5)
        .attr("y2", 5)
        .attr("stroke", "black")
        .attr("stroke-width", 1);
  
    // female
    maleFemaleNode.append("circle")
      .attr("cx", -20 - 4.5)
      .attr("cy", 5)
      .attr("r", 9)
      .attr("fill", "pink")
      .attr("stroke", "black")
      .attr("stroke-width", 1);
  
    // male
    maleFemaleNode.append("circle")
      .attr("cx", 20 + 4.5)
      .attr("cy", 5)
      .attr("r", 9)
      .attr("fill", "green")
      .attr("stroke", "black")
      .attr("stroke-width", 1);
    
    maleFemaleNode.append("text")
      .attr("x", 0) // Centered with respect to the line
      .attr("y", 30) // Below the line
      .attr("text-anchor", "middle") // Center aligns text horizontally
      .text((d, i) => d); // Accessing the country name using the index (i)

  }



  // DRAW BY LEVEL (Graduates By Level )
function drawByLevel( year, data, gender) {

    // WE CLEAN SVG FIRST
    SVG2.selectAll("*").remove();

    // MALE DATA CAPTURED HERE
    const filteredData = data.filter(d => d.Year === year && d.Gender === 'Male');

    // Calculate mean values for each country
    const meanValues = d3.rollups(
        filteredData,
        v => d3.mean(v, d => d.Value),
        d => d.Country
    );

    // Sort mean values by country
    const sortedMeanValues = meanValues.sort((a, b) => d3.ascending(a[0], b[0]));

    // Calculate the education level with the highest value for each country (SOURCE: CHATGPT)
    const maxValuedEducationLevels = d3.rollups(
        filteredData,
        v => {
            const maxValuedLevel = d3.max(v, d => d.Value);
            const maxValuedEducation = v.find(d => d.Value === maxValuedLevel);
            return maxValuedEducation ? maxValuedEducation.education_level : null;
        },
        d => d.Country
    );  

    // Calculate the sum of values associated with maxValuedEducationLevel for each country (SOURCE: CHATGPT)
    const sumOfMaxValuedLevels = d3.rollups(
        filteredData,
        v => d3.sum(v.filter(d => d.education_level === maxValuedEducationLevels.find(([countryName]) => countryName === d.Country)[1]), d => d.Value),
        d => d.Country
    );

    // Create objects with Country, Value (sum of maxValuedEducationLevels), and Education_level (SOURCE: CHATGPT)
    const meanValuesAsObjects = sortedMeanValues.map(([country, value]) => ({
        Country: country,
        Value: sumOfMaxValuedLevels.find(([countryName]) => countryName === country)[1],
        Education_level: maxValuedEducationLevels.find(([countryName]) => countryName === country)[1],
        Gender: 'Male' // Add the 'Gender' variable to the object
    }));


//console.log(meanValuesAsObjects);

    //FEMALE DATA CAPTURED HERE

    const filteredFemaleData = data.filter(d => d.Year === year && d.Gender === 'Female');

    const meanValuesFemale = d3.rollups(
        filteredFemaleData,
        v => d3.mean(v, d => d.Value),
        d => d.Country
    );

    const sortedMeanValuesFemale = meanValuesFemale.sort((a, b) => d3.ascending(a[0], b[0]));

    const maxValuedEducationLevelsFemale = d3.rollups(
        filteredFemaleData,
        v => {
            const maxValuedLevel = d3.max(v, d => d.Value);
            const maxValuedEducation = v.find(d => d.Value === maxValuedLevel);
            return maxValuedEducation ? maxValuedEducation.education_level : null;
        },
        d => d.Country
    );

    const sumOfMaxValuedLevelsFemale = d3.rollups(
        filteredFemaleData,
        v => d3.sum(v.filter(d => d.education_level === maxValuedEducationLevelsFemale.find(([countryName]) => countryName === d.Country)[1]), d => d.Value),
        d => d.Country
    );

    const meanValuesAsObjectsFemale = sortedMeanValuesFemale.map(([country, value]) => ({
        Country: country,
        Value: sumOfMaxValuedLevelsFemale.find(([countryName]) => countryName === country)[1],
        Education_level: maxValuedEducationLevelsFemale.find(([countryName]) => countryName === country)[1],
        Gender: 'Female'
    }));

    //console.log(meanValuesAsObjectsFemale);

  mergedata = [...meanValuesAsObjects, ...meanValuesAsObjectsFemale];
  createWorldMap(mergedata);

  // Male Scale Circles (Size to compare inequality between Genders and amount between the same gender/different countries)
  const valueExtent = d3.extent(mergedata, d => d.Value);

  const minSize = 10; // Minimum circle size
  const maxSize = 35; // Maximum circle size

  const circleSizeScale = d3.scaleLinear()
    .domain(valueExtent) // Domain based on the 'Value' extent
    .range([minSize, maxSize]); // Range for circle sizes


  


  const maleFemaleNode = SVG2.selectAll("g.maleFemaleNode")
    .data(meanValuesAsObjects)
    .enter()
    .append("g")
    .attr("class", "Nodes")
    .attr("transform", (d, i) => `translate(${(i % 5) * 250 + 100}, ${Math.floor(i / 5) * 120 + 30})`);

    maleFemaleNode.append("line")
      .attr("x1", -10 - 4.5)
      .attr("y1", 5)
      .attr("x2", 10 + 4.5)
      .attr("y2", 5)
      .attr("stroke", "black")
      .attr("stroke-width", 1);
    
    
    maleFemaleNode.append("text")
      .attr("x", 0)
      .attr("y", 50)
      .attr("text-anchor", "middle")
      .text((d) => d.Country);
  
    // Tooltips
const info = d3.select("body")
.append("div")
.attr("class", "info")
.style("display", "none");

const maleNode = SVG2.selectAll("g.maleNode")
  .data(meanValuesAsObjects)
  .enter()
  .append("g")
  .attr("class", "Nodes")
  .attr("transform", (d, i) => `translate(${(i % 5) * 250 + 100}, ${Math.floor(i / 5) * 120 + 30})`);

const maleCircles = maleNode.append("circle")
  .attr("cx", 20 + 4.5)
  .attr("cy", 5)
  .attr("r", d => circleSizeScale(d.Value))
  .attr("fill", "green")
  .attr("stroke", "black")
  .attr("stroke-width", 1);

maleCircles.on("mouseover", function(event, d) {
  info.style("display", "block")
    .html(`<strong>Cantidad promedio de personas que alcanzan el grado academico más común:</strong> ${d.Value}<br>
          <strong>Grado académico más común:</strong> ${d.Education_level}`)
    .style("left", event.pageX + "px")
    .style("top", event.pageY + "px");
});

// Hide tooltip on mouseout for 'Male' gender
maleCircles.on("mouseout", function() {
  info.style("display", "none");
});

// Use the filtered female data to create the nodes for female circles
const femaleNode = SVG2.selectAll("g.femaleNode")
  .data(meanValuesAsObjectsFemale)
  .enter()
  .append("g")
  .attr("class", "Nodes")
  .attr("transform", (d, i) => `translate(${(i % 5) * 250 + 100}, ${Math.floor(i / 5) * 120 + 30})`);

// Append circles to the SVG for 'Female' gender
const femaleCircles = femaleNode.append("circle")
  .attr("cx", -20 - 4.5)
  .attr("cy", 5)
  .attr("r", d => circleSizeScale(d.Value)) // Use circleSizeScale for 'Female' gender
  .attr("fill", "pink")
  .attr("stroke", "black")
  .attr("stroke-width", 1);

// Show tooltip on mouseover for 'Female' gender
femaleCircles.on("mouseover", function(event, d) {
  info.style("display", "block")
    .html(`<strong>Cantidad promedio de personas que alcanzan el grado academico más común en el año:</strong> ${d.Value}<br>
          <strong>Grado académico más común:</strong> ${d.Education_level}`)
    .style("left", event.pageX + "px")
    .style("top", event.pageY + "px");
});

// Hide tooltip on mouseout for 'Female' gender
femaleCircles.on("mouseout", function() {
  info.style("display", "none");
});

// Based on the provided gender, hide the male node if 'Female' is passed
if (gender === 'Male') {
  femaleNode.style("display", "none");
} else if (gender === 'Female') {
  maleNode.style("display", "none");
}
  }
/*DRAW BY FIELD AND DRAW BY INSTITUTION HAS THE SAME STRUCTURE BUT DIFFERENT TOOLTIP */  
// DRAW BY FIELD:

function drawbyField( year, data, gender) {

  // WE CLEAN SVG FIRST
  SVG2.selectAll("*").remove();

  // MALE DATA CAPTURED HERE
  const filteredData = data.filter(d => d.Year === year && d.Gender === 'Male');

  // Calculate mean values for each country
  const meanValues = d3.rollups(
      filteredData,
      v => d3.mean(v, d => d.Value),
      d => d.Country
  );

  // Sort mean values by country
  const sortedMeanValues = meanValues.sort((a, b) => d3.ascending(a[0], b[0]));

  // Calculate the education level with the highest value for each country
  const maxValuedEducationLevels = d3.rollups(
      filteredData,
      v => {
          const maxValuedLevel = d3.max(v, d => d.Value);
          const maxValuedEducation = v.find(d => d.Value === maxValuedLevel);
          return maxValuedEducation ? maxValuedEducation.Field : null;
      },
      d => d.Country
  );

  // Calculate the sum of values associated with maxValuedEducationLevel for each country
  const sumOfMaxValuedLevels = d3.rollups(
      filteredData,
      v => d3.sum(v.filter(d => d.Field === maxValuedEducationLevels.find(([countryName]) => countryName === d.Country)[1]), d => d.Value),
      d => d.Country
  );

  // Create objects with Country, Value (sum of maxValuedEducationLevels), and Education_level
  const meanValuesAsObjects = sortedMeanValues.map(([country, value]) => ({
      Country: country,
      Value: sumOfMaxValuedLevels.find(([countryName]) => countryName === country)[1],
      Field: maxValuedEducationLevels.find(([countryName]) => countryName === country)[1],
      Gender: 'Male' // Add the 'Gender' variable to the object
  }));


//console.log(meanValuesAsObjects);

  //FEMALE DATA CAPTURED HERE

  const filteredFemaleData = data.filter(d => d.Year === year && d.Gender === 'Female');

  const meanValuesFemale = d3.rollups(
      filteredFemaleData,
      v => d3.mean(v, d => d.Value),
      d => d.Country
  );

  const sortedMeanValuesFemale = meanValuesFemale.sort((a, b) => d3.ascending(a[0], b[0]));

  const maxValuedEducationLevelsFemale = d3.rollups(
      filteredFemaleData,
      v => {
          const maxValuedLevel = d3.max(v, d => d.Value);
          const maxValuedEducation = v.find(d => d.Value === maxValuedLevel);
          return maxValuedEducation ? maxValuedEducation.Field : null;
      },
      d => d.Country
  );

  const sumOfMaxValuedLevelsFemale = d3.rollups(
      filteredFemaleData,
      v => d3.sum(v.filter(d => d.Field === maxValuedEducationLevelsFemale.find(([countryName]) => countryName === d.Country)[1]), d => d.Value),
      d => d.Country
  );

  const meanValuesAsObjectsFemale = sortedMeanValuesFemale.map(([country, value]) => ({
      Country: country,
      Value: sumOfMaxValuedLevelsFemale.find(([countryName]) => countryName === country)[1],
      Field: maxValuedEducationLevelsFemale.find(([countryName]) => countryName === country)[1],
      Gender: 'Female'
  }));

  //console.log(meanValuesAsObjectsFemale);

mergedata = [...meanValuesAsObjects, ...meanValuesAsObjectsFemale];
createWorldMap(mergedata);
// Male Scale Circles
const valueExtent = d3.extent(mergedata, d => d.Value);

const minSize = 10; // Minimum circle size
const maxSize = 25; // Maximum circle size

const circleSizeScale = d3.scaleLinear()
  .domain(valueExtent) // Domain based on the 'Value' extent
  .range([minSize, maxSize]); // Range for circle sizes





const maleFemaleNode = SVG2.selectAll("g.maleFemaleNode")
  .data(meanValuesAsObjects)
  .enter()
  .append("g")
  .attr("class", "Nodes")
  .attr("transform", (d, i) => `translate(${(i % 5) * 250 + 100}, ${Math.floor(i / 5) * 120 + 30})`);

  maleFemaleNode.append("line")
    .attr("x1", -10 - 4.5)
    .attr("y1", 5)
    .attr("x2", 10 + 4.5)
    .attr("y2", 5)
    .attr("stroke", "black")
    .attr("stroke-width", 1);
  
  
  maleFemaleNode.append("text")
    .attr("x", 0)
    .attr("y", 50)
    .attr("text-anchor", "middle")
    .text((d) => d.Country);

  // Tooltips
const info = d3.select("body")
.append("div")
.attr("class", "info")
.style("display", "none");

const maleNode = SVG2.selectAll("g.maleNode")
.data(meanValuesAsObjects)
.enter()
.append("g")
.attr("class", "Nodes")
.attr("transform", (d, i) => `translate(${(i % 5) * 250 + 100}, ${Math.floor(i / 5) * 120 + 30})`);

const maleCircles = maleNode.append("circle")
.attr("cx", 20 + 4.5)
.attr("cy", 5)
.attr("r", d => circleSizeScale(d.Value))
.attr("fill", "green")
.attr("stroke", "black")
.attr("stroke-width", 1);

maleCircles.on("mouseover", function(event, d) {
info.style("display", "block")
  .html(`<strong>Cantidad de alumnos en elcampo educativo más común:</strong> ${d.Value}<br>
  <strong>Campo educativo más común:</strong> ${d.Field}`)
  .style("left", event.pageX + "px")
  .style("top", event.pageY + "px");
});

// Hide tooltip on mouseout for 'Male' gender
maleCircles.on("mouseout", function() {
info.style("display", "none");
});

// Use the filtered female data to create the nodes for female circles
const femaleNode = SVG2.selectAll("g.femaleNode")
.data(meanValuesAsObjectsFemale)
.enter()
.append("g")
.attr("class", "Nodes")
.attr("transform", (d, i) => `translate(${(i % 5) * 250 + 100}, ${Math.floor(i / 5) * 120 + 30})`);

// Append circles to the SVG for 'Female' gender
const femaleCircles = femaleNode.append("circle")
.attr("cx", -20 - 4.5)
.attr("cy", 5)
.attr("r", d => circleSizeScale(d.Value)) // Use circleSizeScale for 'Female' gender
.attr("fill", "pink")
.attr("stroke", "black")
.attr("stroke-width", 1);

// Show tooltip on mouseover for 'Female' gender
femaleCircles.on("mouseover", function(event, d) {
info.style("display", "block")
  .html(`<strong>Cantidad de alumnos en elcampo educativo más común:</strong> ${d.Value}<br>
        <strong>Campo educativo más común:</strong> ${d.Field}`)
  .style("left", event.pageX + "px")
  .style("top", event.pageY + "px");
});

// Hide tooltip on mouseout for 'Female' gender
femaleCircles.on("mouseout", function() {
info.style("display", "none");
});

// Based on the provided gender, hide the male node if 'Female' is passed
if (gender === 'Male') {
femaleNode.style("display", "none");
} else if (gender === 'Female') {
maleNode.style("display", "none");
}
}

// DRAW BY INSTITUTION TYPE

function drawbyInstitutionType( year, data, gender) {

  // WE CLEAN SVG FIRST
  SVG2.selectAll("*").remove();

  // MALE DATA CAPTURED HERE
  const filteredData = data.filter(d => d.Year === year && d.Gender === 'Male');

  // Calculate mean values for each country
  const meanValues = d3.rollups(
      filteredData,
      v => d3.mean(v, d => d.Value),
      d => d.Country
  );

  // Sort mean values by country
  const sortedMeanValues = meanValues.sort((a, b) => d3.ascending(a[0], b[0]));

  // Calculate the education level with the highest value for each country
  const maxValuedEducationLevels = d3.rollups(
      filteredData,
      v => {
          const maxValuedLevel = d3.max(v, d => d.Value);
          const maxValuedEducation = v.find(d => d.Value === maxValuedLevel);
          return maxValuedEducation ? maxValuedEducation.reference_sector
          : null;
      },
      d => d.Country
  );

  // Calculate the sum of values associated with maxValuedEducationLevel for each country
  const sumOfMaxValuedLevels = d3.rollups(
      filteredData,
      v => d3.sum(v.filter(d => d.reference_sector === maxValuedEducationLevels.find(([countryName]) => countryName === d.Country)[1]), d => d.Value),
      d => d.Country
  );

  // Create objects with Country, Value (sum of maxValuedEducationLevels), and Education_level
  const meanValuesAsObjects = sortedMeanValues.map(([country, value]) => ({
      Country: country,
      Value: sumOfMaxValuedLevels.find(([countryName]) => countryName === country)[1],
      reference_sector: maxValuedEducationLevels.find(([countryName]) => countryName === country)[1],
      Gender: 'Male' // Add the 'Gender' variable to the object
  }));


//console.log(meanValuesAsObjects);

  //FEMALE DATA CAPTURED HERE

  const filteredFemaleData = data.filter(d => d.Year === year && d.Gender === 'Female');

  const meanValuesFemale = d3.rollups(
      filteredFemaleData,
      v => d3.mean(v, d => d.Value),
      d => d.Country
  );

  const sortedMeanValuesFemale = meanValuesFemale.sort((a, b) => d3.ascending(a[0], b[0]));

  const maxValuedEducationLevelsFemale = d3.rollups(
      filteredFemaleData,
      v => {
          const maxValuedLevel = d3.max(v, d => d.Value);
          const maxValuedEducation = v.find(d => d.Value === maxValuedLevel);
          return maxValuedEducation ? maxValuedEducation.reference_sector: null;
      },
      d => d.Country
  );

  const sumOfMaxValuedLevelsFemale = d3.rollups(
      filteredFemaleData,
      v => d3.sum(v.filter(d => d.reference_sector === maxValuedEducationLevelsFemale.find(([countryName]) => countryName === d.Country)[1]), d => d.Value),
      d => d.Country
  );

  const meanValuesAsObjectsFemale = sortedMeanValuesFemale.map(([country, value]) => ({
      Country: country,
      Value: sumOfMaxValuedLevelsFemale.find(([countryName]) => countryName === country)[1],
      reference_sector: maxValuedEducationLevelsFemale.find(([countryName]) => countryName === country)[1],
      Gender: 'Female'
  }));

  //console.log(meanValuesAsObjectsFemale);

mergedata = [...meanValuesAsObjects, ...meanValuesAsObjectsFemale];
createWorldMap(mergedata);
// Male Scale Circles
const valueExtent = d3.extent(mergedata, d => d.Value);

const minSize = 10; // Minimum circle size
const maxSize = 25; // Maximum circle size

const circleSizeScale = d3.scaleLinear()
  .domain(valueExtent) // Domain based on the 'Value' extent
  .range([minSize, maxSize]); // Range for circle sizes





const maleFemaleNode = SVG2.selectAll("g.maleFemaleNode")
  .data(meanValuesAsObjects)
  .enter()
  .append("g")
  .attr("class", "Nodes")
  .attr("transform", (d, i) => `translate(${(i % 5) * 250 + 100}, ${Math.floor(i / 5) * 120 + 30})`);

  maleFemaleNode.append("line")
    .attr("x1", -10 - 4.5)
    .attr("y1", 5)
    .attr("x2", 10 + 4.5)
    .attr("y2", 5)
    .attr("stroke", "black")
    .attr("stroke-width", 1);
  
  
  maleFemaleNode.append("text")
    .attr("x", 0)
    .attr("y", 50)
    .attr("text-anchor", "middle")
    .text((d) => d.Country);

  // Tooltips
const info = d3.select("body")
.append("div")
.attr("class", "info")
.style("display", "none");

const maleNode = SVG2.selectAll("g.maleNode")
.data(meanValuesAsObjects)
.enter()
.append("g")
.attr("class", "Nodes")
.attr("transform", (d, i) => `translate(${(i % 5) * 250 + 100}, ${Math.floor(i / 5) * 120 + 30})`);

const maleCircles = maleNode.append("circle")
.attr("cx", 20 + 4.5)
.attr("cy", 5)
.attr("r", d => circleSizeScale(d.Value))
.attr("fill", "green")
.attr("stroke", "black")
.attr("stroke-width", 1);

maleCircles.on("mouseover", function(event, d) {
info.style("display", "block")
  .html(`<strong>Cantidad de alumnos en el modelo educativo más común:</strong> ${d.Value}<br>
  <strong>Modelo educativo mas comun:</strong> ${d.reference_sector}`)
  .style("left", event.pageX + "px")
  .style("top", event.pageY + "px");
});

// Hide tooltip on mouseout for 'Male' gender
maleCircles.on("mouseout", function() {
info.style("display", "none");
});

// Use the filtered female data to create the nodes for female circles
const femaleNode = SVG2.selectAll("g.femaleNode")
.data(meanValuesAsObjectsFemale)
.enter()
.append("g")
.attr("class", "Nodes")
.attr("transform", (d, i) => `translate(${(i % 5) * 250 + 100}, ${Math.floor(i / 5) * 120 + 30})`);

// Append circles to the SVG for 'Female' gender
const femaleCircles = femaleNode.append("circle")
.attr("cx", -20 - 4.5)
.attr("cy", 5)
.attr("r", d => circleSizeScale(d.Value)) // Use circleSizeScale for 'Female' gender
.attr("fill", "pink")
.attr("stroke", "black")
.attr("stroke-width", 1);

// Show tooltip on mouseover for 'Female' gender
femaleCircles.on("mouseover", function(event, d) {
info.style("display", "block")
  .html(`<strong>Cantidad de alumnos en el modelo educativo más común:</strong> ${d.Value}<br>
        <strong>Modelo educativo mas comun:</strong> ${d.reference_sector}`)
  .style("left", event.pageX + "px")
  .style("top", event.pageY + "px");
});

// Hide tooltip on mouseout for 'Female' gender
femaleCircles.on("mouseout", function() {
info.style("display", "none");
});

// Hide male and female nodes based on gender
if (gender === 'Male') {
femaleNode.style("display", "none");
} else if (gender === 'Female') {
maleNode.style("display", "none");
}
}



/* FUNCTIONS FOR VISUALIZATION 1*/
function createWorldMap(data) {
  // Define a projection and path for the map
  const projection =d3.geoWinkel3();
  const path = d3.geoPath().projection(projection);


  // Load the GeoJSON file
  d3.json("data/paises.json")
    .then(function(geoData) {
      // Fit the projection to the features' bounding box
      projection.fitSize([WIDTH_VIS_1, HEIGHT_VIS_1], geoData);

      // Create a lookup object for quick access to features (SOURCE: CHAT GPT)
      const countryLookup = geoData.features.reduce((lookup, feature) => {
        lookup[feature.properties.name_english] = feature;
        return lookup;
    }, {});
        // Tooltips
      const info = d3.select("body")
      .append("div")
      .attr("class", "info")
      .style("display", "none");

      // Draw the map using the loaded GeoJSON data
      const countries = SVG1.selectAll("path")
      .data(geoData.features)
      .enter()
      .append("path")
      .attr("d", path)
      .attr("stroke", "black")
      .attr("stroke-width", 1)
      .attr("fill", "white")
      .on("mouseover", function(event, d) {
        d3.select(this)
          .attr("stroke-width", 4) // Change border width on mouseover
          .attr("stroke", "Maroon"); // Change border color on mouseover

        // Show tooltip
        info.style("display", "block")
          .html(`<strong>Country:</strong> ${d.properties.name_english}`) // Update with your desired content
          .style("left", event.pageX + "px")
          .style("top", event.pageY + "px");
      })
      .on("mouseout", function() {
        d3.select(this)
          .attr("stroke-width", 1)
          .attr("stroke", "black"); // Reset border color on mouseout

        // Hide tooltip on mouseout
        info.style("display", "none");
      });
  
    // Call function to append country labels based on data received
    worldMapPrint(data, geoData, path);
    const zoom = d3.zoom()
    .scaleExtent([1, 8]) // Define the zoom scale's allowed range
    .on("zoom", zoomed);

  SVG1.call(zoom);

  function zoomed(event) {
    SVG1.selectAll("path")
      .attr("transform", event.transform); // Apply the zoom transformation to all paths
    }
  });
}



  function worldMapPrint(data, geoData, path) {
    // Tooltip
    const info = d3.select("body")
      .append("div")
      .attr("class", "info")
      .style("display", "none");
  
    // Remove any existing country shapes
    SVG1.selectAll(".country").remove();
  
    // Get unique country names from the data
    const uniqueCountries = Array.from(new Set(data.map(d => d.Country)));
  
    // Find the maximum value for each gender per country (SOURCE: CHAT GPT)
    const maxValuesByCountry = uniqueCountries.map(country => {
      const countryData = data.filter(d => d.Country === country);
      const maxMaleValue = Math.max(...countryData.filter(d => d.Gender === "Male").map(d => d.Value), 0);
      const maxFemaleValue = Math.max(...countryData.filter(d => d.Gender === "Female").map(d => d.Value), 0);
      return {
        country: country,
        maxMaleValue: maxMaleValue,
        maxFemaleValue: maxFemaleValue
      };
    });
  
    // Append country shapes for the data received with color based on the dominant gender
    SVG1.selectAll(".country")
      .data(geoData.features)
      .enter()
      .append("path")
      .attr("class", "country")
      .attr("d", path)
      .attr("fill", function(d) {
        const maxValues = maxValuesByCountry.find(country => country.country === d.properties.name_english);
        if (maxValues) {
          return maxValues.maxMaleValue >= maxValues.maxFemaleValue ? "lime" : "pink";
        }
        return "gray"; // Default color if data not found
      })
      .attr("stroke", "black")
      .on("mouseover", function(event, d) { //HOVER
        d3.select(this)
          .attr("stroke-width", 4) // Change border width on mouseover
          .attr("stroke", "Maroon"); // Change border color on mouseover
  
        const maxValues = maxValuesByCountry.find(country => country.country === d.properties.name_english);
        let maxGenderValue = "";
        if (maxValues) {
          maxGenderValue = maxValues.maxMaleValue >= maxValues.maxFemaleValue ? maxValues.maxMaleValue : maxValues.maxFemaleValue;
        }
  
        // Show tooltip
        info.style("display", "block")
          .html(`<strong>Country:</strong> ${d.properties.name_english}<br><strong>Cantidad en genero dominante:</strong> ${maxGenderValue}`)
          .style("left", event.pageX + "px")
          .style("top", event.pageY + "px");
      })
      .on("mouseout", function() {
        d3.select(this)
          .attr("stroke-width", 1)
          .attr("stroke", "black"); // Reset border color on mouseout
  
        // Hide tooltip on mouseout
        info.style("display", "none");
      });
  }
 