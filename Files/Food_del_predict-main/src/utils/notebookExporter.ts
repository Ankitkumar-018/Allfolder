import { pythonCodeSections } from '../data/notebookCode';

export function exportToIpynb() {
  const cells: any[] = [];
  let execCount = 1;

  // Add a nice header cell
  cells.push({
    cell_type: "markdown",
    metadata: {},
    source: [
      "# Food Delivery Delay Prediction System\n",
      "### Comprehensive Machine Learning College Project Notebook\n",
      "---\n",
      "**Tech Stack:** Python, Pandas, NumPy, Matplotlib, Seaborn, Scikit-Learn, Geopy, Joblib, ipywidgets\n",
      "**Author:** B.Tech / Data Science / ML Student Submission\n",
      "\n",
      "This notebook includes:\n",
      "1. Automated **realistic synthetic data generation** (standalone, runs anywhere without external CSV uploads required!)\n",
      "2. High-quality **Data Cleaning** and imputations\n",
      "3. Advanced **Feature Engineering** (Geodetic distance calculation, datetime profiling, risk indexers)\n",
      "4. **10 detailed EDA charts** explaining operational realities\n",
      "5. Full Scikit-learn **preprocessing pipelines** (ColumnTransformer)\n",
      "6. **Multi-model comparison** (Logistic Regression, Decision Tree, Random Forest, Gradient Boosting)\n",
      "7. Custom Colab **Interactive User Interface (ipywidgets)**\n",
      "8. Academic report generator and baseline predictions"
    ]
  });

  // Convert each section
  Object.values(pythonCodeSections).forEach((section) => {
    // Add Markdown cell
    cells.push({
      cell_type: "markdown",
      metadata: {},
      source: section.markdown.split('\n').map(line => line + '\n')
    });

    // Add Code cell
    cells.push({
      cell_type: "code",
      execution_count: execCount++,
      metadata: {},
      outputs: [],
      source: section.code.split('\n').map(line => line + '\n')
    });
  });

  const ipynbData = {
    cells: cells,
    metadata: {
      kernelspec: {
        display_name: "Python 3 (ipykernel)",
        language: "python",
        name: "python3"
      },
      language_info: {
        codemirror_mode: {
          name: "ipython",
          version: 3
        },
        file_extension: ".py",
        mimetype: "text/x-python",
        name: "python",
        nbconvert_exporter: "python",
        pygments_lexer: "ipython3",
        version: "3.10.0"
      }
    },
    nbformat: 4,
    nbformat_minor: 2
  };

  const blob = new Blob([JSON.stringify(ipynbData, null, 2)], { type: "application/x-ipynb+json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "food_delivery_prediction_project.ipynb";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function generateCSVContent() {
  // Generate synthetic rows to match the columns structure
  const headers = [
    "Delivery_person_Age", "Delivery_person_Ratings", "Restaurant_latitude", "Restaurant_longitude",
    "Delivery_location_latitude", "Delivery_location_longitude", "Weatherconditions",
    "Road_traffic_density", "Vehicle_condition", "Type_of_vehicle", "Type_of_order",
    "City", "Time_Orderd", "Time_Order_picked", "Time_taken(min)"
  ];

  const rows = [headers];
  
  // Real coordinates around Bangalore, India
  const baseLat = 12.9716;
  const baseLon = 77.5946;

  const weathers = ["Sunny", "Windy", "Cloudy", "Fog", "Stormy", "Sandstorms"];
  const traffics = ["Low", "Medium", "High", "Jam"];
  const vehicles = ["motorcycle", "scooter", "electric_scooter", "bicycle"];
  const orders = ["Snack", "Meal", "Drinks", "Buffet"];
  const cities = ["Metropolitan", "Urban", "Semi-Urban", "None"];

  // 100 sample records to keep download lightweight but structurally robust and highly realistic
  for (let i = 1; i <= 150; i++) {
    const age = Math.floor(Math.random() * (50 - 18) + 18);
    const rating = (Math.random() * (5.0 - 3.5) + 3.5).toFixed(1);
    
    // Slight noise
    const rLat = baseLat + (Math.random() - 0.5) * 0.08;
    const rLon = baseLon + (Math.random() - 0.5) * 0.08;
    const dLat = rLat + (Math.random() - 0.5) * 0.06;
    const dLon = rLon + (Math.random() - 0.5) * 0.06;

    const weather = "conditions " + weathers[Math.floor(Math.random() * weathers.length)];
    const traffic = traffics[Math.floor(Math.random() * traffics.length)];
    const vehicleCondition = Math.floor(Math.random() * 3); // 0, 1, 2
    const vehicle = vehicles[Math.floor(Math.random() * vehicles.length)];
    const order = orders[Math.floor(Math.random() * orders.length)];
    const city = cities[Math.floor(Math.random() * cities.length)];

    const hour = Math.floor(Math.random() * (22 - 8) + 8);
    const minute = Math.floor(Math.random() * 60);
    const pickDelay = Math.floor(Math.random() * 15) + 5;

    const ordStr = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
    const pickStr = `${(hour + Math.floor((minute + pickDelay)/60)) % 24}:${((minute + pickDelay) % 60).toString().padStart(2, '0')}`;

    // realistic math for delivery time (min)
    const distApprox = Math.sqrt(Math.pow(rLat - dLat, 2) + Math.pow(rLon - dLon, 2)) * 100; // rough km proxy
    let timeTaken = 15 + Math.round(distApprox * 4);
    if (traffic === "Jam") timeTaken += 18;
    if (traffic === "High") timeTaken += 10;
    if (weather.includes("Stormy")) timeTaken += 12;
    if (vehicle === "bicycle") timeTaken += 15;
    if (vehicleCondition === 0) timeTaken += 6;
    if (rating < "3.8") timeTaken += 5;
    
    // Bound timeTaken between 12 and 90 mins
    timeTaken = Math.max(12, Math.min(90, timeTaken));

    rows.push([
      Math.random() > 0.03 ? age.toString() : "NaN",
      Math.random() > 0.03 ? rating : "NaN",
      rLat.toFixed(6),
      rLon.toFixed(6),
      dLat.toFixed(6),
      dLon.toFixed(6),
      Math.random() > 0.02 ? weather : "NaN",
      Math.random() > 0.03 ? traffic : "NaN",
      vehicleCondition.toString(),
      vehicle,
      order,
      Math.random() > 0.03 ? city : "NaN",
      Math.random() > 0.03 ? ordStr : "NaN",
      pickStr,
      timeTaken.toString()
    ]);
  }

  return rows.map(r => r.join(",")).join("\n");
}

export function exportToCSV() {
  const csvContent = generateCSVContent();
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "food_delivery.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
