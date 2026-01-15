// src/services/mockApi.js

// Delays to simulate network latency
const DELAY_MS = 800;
const LONG_DELAY_MS = 2000;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const MOCK_USER = {
  id: 'user_123',
  email: 'demo@deepcoach.ai',
  name: 'Demo User',
  picture: 'https://ui-avatars.com/api/?name=Demo+User&background=0D8ABC&color=fff'
};

const MOCK_COURSES = [
  {
    course_id: 'course_pandas',
    user_id: 'user_123',
    topic: 'Data Science',
    title: 'Mastering Pandas',
    current_stage: 'completed',
    blocks_total: 3,
    blocks_completed: 3,
    is_public: true,
    created_at: '2026-01-26T10:00:00Z',
    description: 'Comprehensive guide to pandas for data analysis and manipulation.'
  },
  {
    course_id: 'course_1',
    user_id: 'user_123',
    topic: 'Advanced Python Design Patterns',
    title: 'Mastering Python Architecture',
    current_stage: 'completed',
    blocks_total: 5,
    blocks_completed: 5,
    is_public: true,
    created_at: '2025-12-15T10:00:00Z',
    description: 'Deep dive into Singleton, Factory, and other architectural patterns.'
  },
  {
    course_id: 'course_finance',
    user_id: 'user_123',
    topic: 'Startup Finance',
    title: 'Startup Financial Strategy',
    current_stage: 'completed',
    blocks_total: 3,
    blocks_completed: 3,
    is_public: false,
    created_at: '2026-01-20T14:30:00Z',
    description: 'Learn how to manage burn rate, raise capital, and model growth.'
  },
  {
    course_id: 'course_photo',
    user_id: 'user_123',
    topic: 'Photography',
    title: 'Visual Storytelling Masterclass',
    current_stage: 'completed',
    blocks_total: 4,
    blocks_completed: 4,
    is_public: true,
    created_at: '2026-01-22T09:15:00Z',
    description: 'Master the exposure triangle and composition techniques.'
  },
  {
    course_id: 'course_sys',
    user_id: 'user_123',
    topic: 'System Design',
    title: 'Scalable System Architecture',
    current_stage: 'completed',
    blocks_total: 4,
    blocks_completed: 4,
    is_public: false,
    created_at: '2026-01-25T11:20:00Z',
    description: 'Design distributed systems that can handle millions of users.'
  }
];

// Rich Content Database for Demo
const COURSE_DATA = {
    'course_pandas': {
    "title": "Mastering Pandas",
    "topic": "Data Science",
    "blocks": [
        {
            "block_number": 1,
            "title": "Module 1",
            "sub_blocks": [
                {
                    "title": "Pandas in the Python Ecosystem - Where It Fits with NumPy, Matplotlib, and scikit-learn",
                    "content": "# pandas in the Python ecosystem - where it fits with NumPy, Matplotlib, and scikit-learn\n\n**Block 1, Sub-block 1**\n\n---\n\n# Pandas in the Python Ecosystem\n\nPandas doesn't exist in isolation\u2014it's part of a powerful ecosystem of libraries that work together to enable data science workflows. Understanding where pandas fits helps you leverage the right tool for each task.\n\n## The Data Science Stack\n\n```mermaid\ngraph TD\n    A[\"Raw Data\"] --> B[\"NumPy<br/>Foundation Layer\"]\n    B --> C[\"Pandas<br/>Data Manipulation\"]\n    C --> D[\"Data Cleaning<br/>& Preparation\"]\n    D --> E{Analysis Type}\n    E -->|Visualization| F[\"Matplotlib<br/>Plotting & Graphics\"]\n    E -->|ML Models| G[\"scikit-learn<br/>Machine Learning\"]\n    F --> H[\"Visual Insights\"]\n    G --> I[\"Predictions<br/>& Models\"]\n    H --> J[\"Results\"]\n    I --> J\n```\n\nAs shown above, pandas sits at the center of the data science workflow, building on NumPy's foundation and feeding into visualization and machine learning tools.\n\n### NumPy: The Foundation\n\n**NumPy** provides the foundation that pandas builds upon. While NumPy excels at numerical computing with homogeneous arrays, pandas extends this with:\n- **Labeled data**: Row and column names instead of just indices\n- **Mixed data types**: Handle strings, numbers, dates, and categories together\n- **Missing data handling**: Built-in NaN support and methods to handle gaps\n\n```python\nimport numpy as np\nimport pandas as pd\n\n# NumPy: Fast numerical operations on uniform data\narr = np.array([1, 2, 3, 4, 5])\nresult = arr * 2\n\n# Pandas: Labeled, mixed-type data\ndf = pd.DataFrame({\n    'name': ['Alice', 'Bob', 'Charlie'],\n    'age': [25, 30, 35],\n    'salary': [50000.0, 60000.0, np.nan]\n})\n```\n\n### Matplotlib: Visualization\n\n**Matplotlib** is the primary visualization library, and pandas integrates seamlessly with it. Pandas DataFrames have built-in `.plot()` methods that generate Matplotlib figures:\n\n```python\n# Quick plotting directly from pandas\ndf.plot(x='name', y='salary', kind='bar')\n\n# Or use matplotlib directly for more control\nimport matplotlib.pyplot as plt\nplt.scatter(df['age'], df['salary'])\nplt.show()\n```\n\nPandas handles data preparation and aggregation, while Matplotlib provides fine-grained visualization control.\n\n### Scikit-learn: Machine Learning\n\n**Scikit-learn** is the machine learning library, and pandas is its ideal data preparation partner. The typical workflow is:\n\n1. **Load and explore** with pandas\n2. **Clean and transform** with pandas\n3. **Feed to scikit-learn** for modeling\n\n```python\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.linear_model import LinearRegression\n\n# Pandas prepares the data\nX = df[['age']]\ny = df['salary']\n\n# Scikit-learn trains the model\nX_train, X_test, y_train, y_test = train_test_split(X, y)\nmodel = LinearRegression()\nmodel.fit(X_train, y_train)\n```\n\n## A Typical Data Science Workflow\n\n```mermaid\ngraph TD\n    A[\"\ud83d\udcca Data Source\"] --> B[\"\ud83d\udc3c Ingest<br/>Pandas\"]\n    B --> C[\"\ud83e\uddf9 Clean & Transform<br/>Pandas\"]\n    C --> D[\"\ud83d\udcc8 Explore<br/>Matplotlib\"]\n    D --> E[\"\ud83e\udd16 Model<br/>Scikit-learn\"]\n    E --> F[\"\u2705 Results<br/>& Insights\"]\n    \n    style A fill:#e1f5ff\n    style B fill:#fff3e0\n    style C fill:#f3e5f5\n    style D fill:#e8f5e9\n    style E fill:#fce4ec\n    style F fill:#f1f8e9\n```\n\nThe diagram above illustrates the complete data science pipeline. Here's what happens at each stage:\n\n- **Data Source** \u2192 Raw data in various formats\n- **Ingest** \u2192 Pandas reads CSV, Excel, SQL databases\n- **Clean & Transform** \u2192 Pandas handles missing values, duplicates, and type conversion\n- **Explore** \u2192 Pandas + Matplotlib create exploratory plots\n- **Model** \u2192 Scikit-learn trains on pandas DataFrames\n- **Results** \u2192 Pandas stores predictions, Matplotlib visualizes outcomes\n\n## Why Pandas is Essential\n\nWhile you *could* use NumPy for everything, pandas saves enormous time:\n\n- **Readability**: Named columns are clearer than `array[:, 5]`\n- **Flexibility**: Mix integers, strings, dates, and floats in one structure\n- **Convenience**: Built-in functions for common operations (groupby, merge, fillna)\n- **Integration**: Works seamlessly with the entire Python ecosystem\n\n## When to Use Each Library\n\n| Task | Best Tool |\n|------|----------|\n| Fast numerical operations on uniform data | NumPy |\n| Loading, cleaning, transforming tabular data | Pandas |\n| Creating publication-quality visualizations | Matplotlib |\n| Building predictive models | Scikit-learn |\n\nPandas is the glue that connects data loading to analysis, making it indispensable for real-world data science projects."
                },
                {
                    "title": "Core Problems pandas Solves - Structured Data Handling, Missing Values, and Data Alignment",
                    "content": "# Core problems pandas solves - structured data handling, missing values, and data alignment\n\n**Block 1, Sub-block 2**\n\n---\n\n# Core Problems Pandas Solves\n\nPandas addresses three fundamental challenges in data manipulation that would otherwise require complex, error-prone code in raw Python:\n\n## 1. Structured Data Handling\n\nWorking with tabular data in plain Python is cumbersome. Without pandas, you'd manage data using nested lists or dictionaries:\n\n```python\n# Without pandas - tedious and error-prone\ndata = {\n    'names': ['Alice', 'Bob', 'Charlie'],\n    'ages': [25, 30, 35],\n    'salaries': [50000, 60000, 75000]\n}\n\n\n# Manual filtering\nseniors = [data['names'][i] for i, age in enumerate(data['ages']) if age > 28]\n```\n\nWith pandas, the same operation becomes intuitive:\n\n```python\nimport pandas as pd\n\ndf = pd.DataFrame({\n    'names': ['Alice', 'Bob', 'Charlie'],\n    'ages': [25, 30, 35],\n    'salaries': [50000, 60000, 75000]\n})\n\n# Clean, readable filtering\nseniors = df[df['ages'] > 28]['names']\n```\n\nPandas provides **labeled rows and columns**, making code self-documenting and reducing indexing errors. Operations like filtering, grouping, and aggregation become single-line expressions instead of nested loops.\n\n## 2. Missing Value Management\n\nReal-world datasets are messy. Missing values (represented as `NaN` in pandas) are inevitable, and handling them manually is tedious:\n\n```python\n# Without pandas - manual null checking\nvalues = [10, None, 20, None, 30]\ntotal = sum([v for v in values if v is not None])\n```\n\nPandas provides built-in methods specifically designed for missing data:\n\n```python\n# With pandas - elegant handling\ndata = pd.Series([10, None, 20, None, 30])\n\ndata.dropna()           # Remove missing values\ndata.fillna(0)          # Replace with default\ndata.interpolate()      # Estimate missing values\ndata.isnull().sum()     # Count missing values\n```\n\nPandas treats missing values as a **first-class citizen**, offering multiple strategies for handling them rather than forcing workarounds.\n\n## 3. Data Alignment\n\nOne of pandas' most powerful features is automatic alignment by index. When combining datasets, pandas intelligently matches rows:\n\n```python\n# Creating two datasets with different orderings\nsales = pd.Series([100, 200, 150], index=['NYC', 'LA', 'Chicago'])\npopulation = pd.Series([8M, 4M, 2.7M], index=['LA', 'Chicago', 'NYC'])\n\n# Pandas automatically aligns by index - no manual reordering needed!\nratio = sales / population\n# Result maintains correct city-to-city correspondence\n```\n\n```mermaid\ngraph TD\n    A[\"Two Series/DataFrames<br/>with Different Orders\"] --> B[\"Series A<br/>Index: 0,1,2\"]\n    A --> C[\"Series B<br/>Index: 2,0,1\"]\n    \n    B --> D[\"Pandas Operation<br/>A + B\"]\n    C --> D\n    \n    D --> E[\"Automatic Index<br/>Matching Occurs\"]\n    \n    E --> F[\"Values Aligned<br/>by Index Labels\"]\n    \n    F --> G[\"Result:<br/>Correct Calculation<br/>No Manual Reordering\"]\n    \n    H[\"Without Alignment<br/>Position-based<br/>Wrong Results\"] -.->|Avoided| G\n```\n\nThe diagram above illustrates how pandas automatically aligns data by index labels rather than position. Without this alignment, you'd manually verify matching indices or risk silent errors where data gets mismatched. Pandas prevents these bugs automatically.\n\n## Why This Matters\n\nThese three capabilities combine to solve the **\"data wrangling problem\"**\u2014the reality that 80% of data work involves cleaning and preparing data rather than analysis. Pandas eliminates:\n\n- **Boilerplate code**: No manual loops for common operations\n- **Silent bugs**: Automatic alignment prevents index mismatches\n- **Cognitive load**: Readable syntax matches how analysts think about data\n\nWithout pandas, working with real-world datasets would require either writing thousands of lines of utility code or using less flexible tools. Pandas is the bridge between Python's simplicity and the complexity of data manipulation."
                },
                {
                    "title": "Real-World Use Cases - Data Cleaning, Transformation, and Analysis Workflows",
                    "content": "# Real-world use cases - data cleaning, transformation, and analysis workflows\n\n**Block 1, Sub-block 3**\n\n---\n\n## Real-World Use Cases: Data Cleaning, Transformation, and Analysis Workflows\n\nPandas excels at solving the messy, repetitive tasks that consume 80% of a data professional's time. Here are the workflows where pandas becomes indispensable:\n\n### Data Cleaning: Making Raw Data Usable\n\nRaw data is rarely perfect. Pandas provides tools to handle missing values, duplicates, and inconsistencies:\n\n```python\nimport pandas as pd\n\n# Load raw dataset\ndf = pd.read_csv('customer_data.csv')\n\n# Handle missing values\ndf['age'].fillna(df['age'].median(), inplace=True)\ndf.dropna(subset=['email'], inplace=True)\n\n# Remove duplicates\ndf = df.drop_duplicates(subset=['customer_id'])\n\n# Fix data types\ndf['signup_date'] = pd.to_datetime(df['signup_date'])\n```\n\n**Real example:** An e-commerce company receives customer data from multiple sources with inconsistent formatting, missing phone numbers, and duplicate entries. Pandas cleans this in minutes, preventing downstream analysis errors.\n\n### Data Transformation: Reshaping for Insights\n\nRaw data rarely comes in the format you need. Pandas enables powerful transformations:\n\n```python\n# Group and aggregate sales by region\nregional_sales = df.groupby('region')['sales'].agg([\n    ('total', 'sum'),\n    ('average', 'mean'),\n    ('count', 'count')\n])\n\n# Pivot table for cross-tabulation\nmonthly_pivot = df.pivot_table(\n    values='revenue',\n    index='month',\n    columns='product_category',\n    aggfunc='sum'\n)\n\n# Create new features\ndf['customer_lifetime_value'] = df.groupby('customer_id')['purchase_amount'].transform('sum')\n```\n\n**Real example:** A financial analyst needs to convert transaction-level data into monthly summaries by department. Pandas groupby and pivot operations accomplish this in seconds rather than hours of manual Excel work.\n\n### Analysis Workflows: From Data to Decisions\n\nA typical pandas workflow integrates cleaning, transformation, and analysis into a seamless pipeline:\n\n```mermaid\ngraph TD\n    A[Raw Data] --> B[Load Data]\n    B --> C[Explore Data]\n    C --> D[Clean Data]\n    D --> E[Handle Missing Values]\n    E --> F[Remove Duplicates]\n    F --> G[Transform Data]\n    G --> H[Feature Engineering]\n    H --> I[Normalize/Scale]\n    I --> J[Analyze Data]\n    J --> K[Statistical Analysis]\n    K --> L[Visualization]\n    L --> M[Generate Insights]\n    M --> N[Report Results]\n```\n\nThe workflow follows these key stages:\n\n1. **Load**: Read data from CSV, Excel, SQL database, or APIs\n2. **Clean**: Handle missing values, remove duplicates, standardize formats\n3. **Transform**: Filter, group, aggregate, and create derived features\n4. **Analyze**: Calculate statistics, identify patterns, prepare for visualization\n5. **Export**: Save results to CSV, Excel, or database\n\n**Real example:** A healthcare organization analyzes patient outcomes across 50 hospitals. They load data from multiple sources, clean inconsistent patient IDs, group by hospital and treatment type, calculate survival rates, and identify underperforming facilities\u2014all in one pandas script.\n\n### Why Pandas Solves These Problems\n\n- **Speed**: What takes hours in Excel happens in seconds\n- **Reproducibility**: Code-based workflows are auditable and repeatable\n- **Scalability**: Handle millions of rows without slowdown\n- **Flexibility**: Combine multiple operations in a single pipeline\n- **Integration**: Works seamlessly with NumPy, Scikit-learn, and visualization libraries\n\n### When to Reach for Pandas\n\nUse pandas when you need to:\n- Clean messy, real-world datasets\n- Perform exploratory data analysis\n- Create aggregations and summaries\n- Prepare data for machine learning\n- Generate reports with transformed data\n\nWithout pandas, these workflows require writing custom code in raw Python\u2014error-prone and time-consuming. Pandas provides battle-tested, optimized solutions for the exact problems data professionals face daily."
                }
            ]
        },
        {
            "block_number": 2,
            "title": "Module 2",
            "sub_blocks": [
                {
                    "title": "Series Fundamentals - Creating Series, Understanding Indexes, and Accessing Elements",
                    "content": "# Series fundamentals - creating Series, understanding indexes, and accessing elements\n\n**Block 2, Sub-block 1**\n\n---\n\n# Series Fundamentals\n\nA **Series** is a one-dimensional labeled array in pandas, combining the functionality of a list with the power of labeled indexing. It's the building block for understanding DataFrames.\n\n## Anatomy of a Series\n\n![Series Structure and Components - Show a Series object broken down into its constituent parts: index column, values column, with arrows pointing to dtype and name properties. Include a simple example like temperatures Series.](https://res.cloudinary.com/dzsb7nxnm/image/upload/v1766669843/course_visuals/ai_generated/course_visuals/ai_generated/Series_Structure_and_Components_20251225_133720.jpg)\n\nEvery Series consists of:\n- **Values**: The actual data (numpy array)\n- **Index**: Labels for each value (default: 0, 1, 2, ...)\n- **dtype**: Data type of the values\n- **Name**: Optional identifier for the Series\n\n## Creating Series\n\n### From a List or Array\n\n```python\nimport pandas as pd\n\n# Basic Series from a list\ns = pd.Series([10, 20, 30, 40])\nprint(s)\n# Output:\n# 0    10\n# 1    20\n# 2    30\n# 3    40\n# dtype: int64\n```\n\n### With Custom Index\n\n```python\n# Define meaningful labels\ntemperatures = pd.Series(\n    [72, 75, 68, 71],\n    index=['Monday', 'Tuesday', 'Wednesday', 'Thursday'],\n    name='Daily Temps (\u00b0F)'\n)\n```\n\n### From a Dictionary\n\n```python\n# Keys become the index automatically\nstudent_scores = pd.Series({\n    'Alice': 95,\n    'Bob': 87,\n    'Charlie': 92\n})\n```\n\n### From a Scalar Value\n\n```python\n# Repeat a single value with specified index\ndefault_values = pd.Series(0, index=['A', 'B', 'C', 'D'])\n```\n\n## Understanding Indexes\n\nThe index is crucial for Series functionality:\n\n- **Default Index**: Integer positions (0, 1, 2, ...)\n- **Custom Index**: Any hashable values (strings, dates, numbers)\n- **Unique or Duplicate**: Indexes can have repeated labels\n- **Ordered**: Maintains insertion order (Python 3.7+)\n\n```python\n# Access index information\nprint(temperatures.index)  # Index(['Monday', 'Tuesday', ...])\nprint(temperatures.index.values)  # Array of index labels\nprint(temperatures.index.name)  # None (if not set)\n```\n\n## Accessing Elements\n\nThe method you choose for accessing Series elements depends on whether you're working with labels, positions, or conditions. The flowchart below guides you through the decision:\n\n```mermaid\ngraph TD\n    A[\"Need to access<br/>elements?\"]\n    A -->|Yes| B{\"Know the<br/>label?\"}\n    A -->|No| Z[\"Review your<br/>data structure\"]\n    \n    B -->|Yes| C[\".loc method\"]\n    C --> C1[\"Example:<br/>df.loc['row1']\"]\n    \n    B -->|No| D{\"Know<br/>position?\"}\n    \n    D -->|Yes| E[\".iloc method\"]\n    E --> E1[\"Example:<br/>df.iloc[0, 1]\"]\n    \n    D -->|No| F{\"Need to<br/>filter?\"}\n    \n    F -->|Yes| G[\"Boolean<br/>indexing\"]\n    G --> G1[\"Example:<br/>df[df > 5]\"]\n    \n    F -->|No| H[\"Use query()<br/>or other method\"]\n    H --> H1[\"Example:<br/>df.query()\"]\n```\n\n### Label-Based Access (Recommended)\n\n```python\n# Single element using label\nmonday_temp = temperatures['Monday']  # Returns 72\n\n# Multiple elements\nweekday_temps = temperatures[['Monday', 'Tuesday', 'Wednesday']]\n```\n\n### Position-Based Access\n\n```python\n# Using integer location (like list indexing)\nfirst_temp = temperatures.iloc[0]  # Returns 72\n\n# Slicing by position\nfirst_three = temperatures.iloc[0:3]\n```\n\n### Label-Based Slicing\n\n```python\n# Inclusive on both ends (different from Python slicing!)\nslice_result = temperatures.loc['Monday':'Wednesday']\n```\n\n### Boolean Indexing\n\n```python\n# Filter based on conditions\nhot_days = temperatures[temperatures > 70]\n# Returns only days with temperature > 70\n```\n\n## Key Differences: `.loc` vs `.iloc`\n\n| Method | Type | Example | Behavior |\n|--------|------|---------|----------|\n| `.loc` | Label-based | `s.loc['Monday']` | Uses index labels |\n| `.iloc` | Position-based | `s.iloc[0]` | Uses integer positions |\n\n## Practical Example\n\n```python\n# Create a sales Series\nsales = pd.Series(\n    [1500, 2300, 1800, 2100, 1950],\n    index=pd.date_range('2024-01-01', periods=5),\n    name='Daily Sales'\n)\n\n# Access and filter\nprint(sales['2024-01-02'])  # Label access\nprint(sales.iloc[1])  # Position access\nprint(sales[sales > 2000])  # Boolean filter\nprint(sales.mean())  # Built-in statistics\n```\n\n## Best Practices\n\n- Use **meaningful indexes** for clarity and maintainability\n- Prefer **`.loc`** for label-based access in production code\n- Use **`.iloc`** when you need positional access\n- Leverage **boolean indexing** for filtering operations\n- Check **`.dtype`** to understand your data type"
                },
                {
                    "title": "DataFrame Fundamentals - Creating DataFrames, Exploring Structure with Shape/Info/Head",
                    "content": "# DataFrame fundamentals - creating DataFrames, exploring structure with shape/info/head\n\n**Block 2, Sub-block 2**\n\n---\n\n# Creating DataFrames and Exploring Structure\n\nDataFrames are the workhorse of pandas\u2014two-dimensional labeled tables with rows and columns. Understanding how to create and inspect them is essential for any data analysis workflow.\n\n## Creating DataFrames\n\nThere are multiple ways to create a DataFrame, each suited to different data sources:\n\n### From Dictionaries\nThe most intuitive method for small datasets:\n\n```python\nimport pandas as pd\n\ndata = {\n    'name': ['Alice', 'Bob', 'Charlie'],\n    'age': [25, 30, 35],\n    'salary': [50000, 60000, 75000]\n}\n\ndf = pd.DataFrame(data)\n```\n\nEach dictionary key becomes a column, and values become column data.\n\n### From Lists of Lists\nUseful when data is already tabular:\n\n```python\ndata = [\n    ['Alice', 25, 50000],\n    ['Bob', 30, 60000],\n    ['Charlie', 35, 75000]\n]\n\ndf = pd.DataFrame(data, columns=['name', 'age', 'salary'])\n```\n\n### From External Files\nReal-world data typically comes from files:\n\n```python\n# CSV files\ndf = pd.read_csv('data.csv')\n\n# Excel files\ndf = pd.read_excel('data.xlsx')\n\n# JSON files\ndf = pd.read_json('data.json')\n```\n\n![DataFrame creation methods flowchart - Show the decision tree for choosing which creation method based on data source (dictionary, list, CSV, Excel, JSON, SQL, API). Include brief examples of when to use each.](https://res.cloudinary.com/dzsb7nxnm/image/upload/v1766669896/course_visuals/ai_generated/course_visuals/ai_generated/DataFrame_creation_methods_flowchart_20251225_133815.jpg)\n\nThe flowchart above illustrates how to select the most appropriate creation method based on your data source, from simple in-memory structures to external files and databases.\n\n## Exploring DataFrame Structure\n\nOnce created, you need to understand what you're working with. Three essential methods reveal DataFrame anatomy:\n\n### `.shape`\nReturns a tuple of (rows, columns):\n\n```python\ndf.shape  # Output: (3, 3)\n```\n\nQuickly tells you dataset dimensions. A dataset with 1,000,000 rows and 50 columns would return `(1000000, 50)`.\n\n### `.info()`\nProvides a comprehensive overview:\n\n```python\ndf.info()\n```\n\nOutput shows:\n- Column names and data types (int64, object, float64, etc.)\n- Non-null counts (identifies missing values)\n- Memory usage\n- Index information\n\nThis is critical for detecting data quality issues early. If a numeric column shows `object` type, it likely contains text that should be converted.\n\n### `.head()`\nDisplays the first few rows (default: 5):\n\n```python\ndf.head()      # First 5 rows\ndf.head(10)    # First 10 rows\ndf.tail()      # Last 5 rows\n```\n\nVisually inspect data patterns, formatting, and outliers. Complements `.info()` by showing actual values.\n\n## Practical Workflow Example\n\n```python\n# Load data\ndf = pd.read_csv('sales.csv')\n\n# Check dimensions\nprint(f\"Dataset has {df.shape[0]} records and {df.shape[1]} features\")\n\n# Inspect structure and data types\ndf.info()\n\n# Preview actual data\nprint(df.head())\n```\n\n![DataFrame anatomy with shape, info, and head output - Visual representation showing a sample DataFrame with annotations pointing to: column headers, index, data types, dimensions (rows \u00d7 columns), and highlight what each inspection method reveals (shape shows dimensions, info shows types/nulls, head shows sample rows).](https://res.cloudinary.com/dzsb7nxnm/image/upload/v1766669892/course_visuals/ai_generated/course_visuals/ai_generated/DataFrame_anatomy_with_shape__info__and_head_outpu_20251225_133811.jpg)\n\nThe diagram above shows how each inspection method reveals different aspects of your DataFrame\u2014from overall dimensions and data types to actual sample values and missing data patterns.\n\n## Why This Matters\n\nThese three methods form your first line of defense against data problems:\n- **`.shape`** catches obvious issues (empty datasets, unexpected row counts)\n- **`.info()`** reveals data type mismatches and missing values\n- **`.head()`** validates that data loaded correctly and looks reasonable\n\nSkipping this exploration step often leads to subtle bugs later in analysis. Professional data scientists always inspect data structure before proceeding with analysis."
                },
                {
                    "title": "Indexes and Labels - How pandas Uses Labels for Alignment and Data Access",
                    "content": "# Indexes and labels - how pandas uses labels for alignment and data access\n\n**Block 2, Sub-block 3**\n\n---\n\n# Indexes and Labels: How Pandas Uses Labels for Alignment and Data Access\n\nPandas' indexes are the backbone of its data alignment capabilities. Unlike NumPy arrays that rely solely on integer positions, pandas uses explicit labels to identify rows and columns, enabling intuitive data access and automatic alignment during operations.\n\n## Understanding Index Objects\n\nEvery Series and DataFrame has an index\u2014a labeled array that identifies rows (and columns for DataFrames). Indexes can be integers, strings, dates, or any hashable object.\n\n```python\nimport pandas as pd\n\n# Series with default integer index\ns1 = pd.Series([10, 20, 30], index=['a', 'b', 'c'])\nprint(s1)\n# a    10\n# b    20\n# c    30\n\n# DataFrame with custom row and column labels\ndf = pd.DataFrame(\n    [[1, 2], [3, 4], [5, 6]],\n    index=['row1', 'row2', 'row3'],\n    columns=['col_A', 'col_B']\n)\n```\n\n## Label-Based vs Position-Based Access\n\nPandas provides two primary ways to access data:\n\n**Label-based access (.loc):** Uses index labels to retrieve data\n```python\ns1.loc['b']  # Returns 20\ndf.loc['row2', 'col_A']  # Returns 3\ndf.loc['row1':'row2']  # Slice includes endpoints (unlike Python)\n```\n\n**Position-based access (.iloc):** Uses integer positions like NumPy\n```python\ns1.iloc[1]  # Returns 20 (second element)\ndf.iloc[1, 0]  # Returns 3 (second row, first column)\ndf.iloc[0:2]  # Slice excludes endpoint (standard Python behavior)\n```\n\n![Comparison of label-based (.loc) vs position-based (.iloc) access methods - Show a Series with custom index labels and demonstrate how .loc and .iloc retrieve different elements based on labels vs positions](https://res.cloudinary.com/dzsb7nxnm/image/upload/v1766669951/course_visuals/ai_generated/course_visuals/ai_generated/Comparison_of_label_based___loc__vs_position_based_20251225_133909.jpg)\n\nThe visualization above illustrates the key difference: `.loc` retrieves data by matching labels, while `.iloc` uses numeric positions regardless of what the labels are.\n\n## Automatic Alignment During Operations\n\nPandas' most powerful feature is automatic alignment by labels. When performing operations on Series or DataFrames with different indexes, pandas aligns data by matching labels, not positions.\n\n```python\ns1 = pd.Series([10, 20, 30], index=['a', 'b', 'c'])\ns2 = pd.Series([100, 200, 400], index=['a', 'c', 'd'])\n\n# Addition aligns by labels\nresult = s1 + s2\n# a    110.0\n# b      NaN\n# c    330.0\n# d      NaN\n```\n\nNotice how 'b' and 'd' become NaN because they don't have matching labels in both Series. This alignment behavior prevents silent data mismatches that would occur with position-based operations.\n\n```mermaid\ngraph TD\n    A[\"Series Addition<br/>with Different Indexes\"] --> B[\"Series A<br/>Index: 0,1,2\"]\n    A --> C[\"Series B<br/>Index: 1,2,3\"]\n    \n    B --> D[\"Values A<br/>10, 20, 30\"]\n    C --> E[\"Values B<br/>100, 200, 300\"]\n    \n    D --> F[\"Alignment Process\"]\n    E --> F\n    \n    F --> G[\"Index 0: 10 + NaN\"]\n    F --> H[\"Index 1: 20 + 100\"]\n    F --> I[\"Index 2: 30 + 200\"]\n    F --> J[\"Index 3: NaN + 300\"]\n    \n    G --> K[\"Result: NaN\"]\n    H --> L[\"Result: 120\"]\n    I --> M[\"Result: 230\"]\n    J --> N[\"Result: NaN\"]\n    \n    K --> O[\"Final Series<br/>0\u2192NaN, 1\u2192120<br/>2\u2192230, 3\u2192NaN\"]\n    L --> O\n    M --> O\n    N --> O\n```\n\nThe diagram above shows how pandas matches indexes during addition: only positions with matching labels produce numeric results, while unmatched labels generate NaN values.\n\n## Index Properties and Methods\n\nIndexes have useful properties for inspection and manipulation:\n\n```python\ndf.index  # Access row index\ndf.columns  # Access column index (also an Index object)\ndf.index.name = 'identifier'  # Name the index\ndf.reset_index()  # Convert index to column\ndf.set_index('col_A')  # Make a column the index\ndf.sort_index()  # Sort by index labels\n```\n\n## Multi-Level Indexes\n\nFor complex data, pandas supports hierarchical indexes:\n\n```python\nindex = pd.MultiIndex.from_tuples(\n    [('US', 'CA'), ('US', 'NY'), ('UK', 'LDN')],\n    names=['country', 'city']\n)\ns = pd.Series([100, 200, 300], index=index)\ns.loc['US']  # Access all US entries\ns.loc[('US', 'CA')]  # Access specific location\n```\n\n## Why Labels Matter\n\nLabel-based indexing makes pandas ideal for real-world data where meaningful identifiers (dates, product codes, geographic regions) are more important than positions. This design choice enables:\n\n- **Robust data alignment** across different datasets\n- **Intuitive data selection** using domain-specific labels\n- **Prevention of silent errors** from misaligned positions\n- **Flexible reshaping** and reorganization of data\n\nMastering index manipulation is essential for efficient pandas workflows and reliable data analysis."
                },
                {
                    "title": "Data Types and dtypes - Understanding and Working with Different Column Types",
                    "content": "# Data types and dtypes - understanding and working with different column types\n\n**Block 2, Sub-block 4**\n\n---\n\n# Understanding and Working with Different Column Types\n\nData types (dtypes) define how pandas interprets and stores values in Series and DataFrames. Choosing and managing the correct dtype is crucial for memory efficiency, performance, and preventing unexpected behavior.\n\n## Common Pandas Data Types\n\nPandas supports several primary dtypes:\n\n- **int64**: Integer values (whole numbers). Use `int32` or `int16` for memory optimization\n- **float64**: Floating-point numbers (decimals). Default for numeric columns with missing values\n- **object**: Strings, mixed types, or any Python object. Often the default for text data\n- **bool**: Boolean values (True/False)\n- **datetime64**: Date and time values. Essential for time-series analysis\n- **category**: Categorical data with limited distinct values. More memory-efficient than object\n- **timedelta64**: Time duration differences\n\n## Inspecting Data Types\n\nAlways inspect your DataFrame's dtypes when first loading data:\n\n```python\nimport pandas as pd\n\ndf = pd.read_csv('sales_data.csv')\n\n# View all column dtypes\nprint(df.dtypes)\n\n# Get dtype of specific column\nprint(df['price'].dtype)\n\n# Get summary info including dtypes\ndf.info()\n```\n\nThe `.info()` method is particularly useful as it shows dtypes, non-null counts, and memory usage.\n\n## Converting Between Data Types\n\nOften you'll need to convert columns to appropriate types. Use `.astype()` for conversion:\n\n```python\n# Convert string to numeric\ndf['quantity'] = df['quantity'].astype('int64')\n\n# Convert to category (saves memory for repeated values)\ndf['region'] = df['region'].astype('category')\n\n# Convert to datetime\ndf['order_date'] = pd.to_datetime(df['order_date'])\n\n# Convert to boolean\ndf['is_premium'] = df['is_premium'].astype('bool')\n```\n\n## Handling Missing Values During Conversion\n\nWhen converting integers with missing values, pandas converts to float64 (since int64 cannot represent NaN). For cleaner handling, use nullable integer types:\n\n```mermaid\ngraph TD\n    A[\"Need to Convert Data?\"] --> B{What's Your Data?}\n    \n    B -->|Numeric| C{Integer or Float?}\n    B -->|Text| D{Fixed Length?}\n    B -->|Categorical| E{Few Unique Values?}\n    B -->|Boolean| F[\"Use: bool<br/>1 byte\"]\n    \n    C -->|Integer| G{Range Known?}\n    C -->|Float| H{Precision Needed?}\n    \n    G -->|Small Range| I[\"Use: int8/int16<br/>1-2 bytes\"]\n    G -->|Large Range| J[\"Use: int64<br/>8 bytes\"]\n    \n    H -->|High Precision| K[\"Use: float64<br/>8 bytes\"]\n    H -->|Lower Precision| L[\"Use: float32<br/>4 bytes\"]\n    \n    D -->|Yes, Fixed| M[\"Use: string<br/>Variable\"]\n    D -->|No, Variable| N[\"Use: object<br/>Variable\"]\n    \n    E -->|Yes, Few| O[\"Use: category<br/>Optimized\"]\n    E -->|No, Many| P[\"Use: object<br/>Variable\"]\n    \n    Q[\"Memory Hierarchy<br/>Most Efficient\"] --> R[\"bool &lt; int8 &lt; int16<br/>&lt; int32 &lt; int64\"]\n    R --> S[\"float32 &lt; float64\"]\n    S --> T[\"category &lt; string<br/>&lt; object<br/>Least Efficient\"]\n    \n    I --> U[\"Conversion Complete\"]\n    J --> U\n    K --> U\n    L --> U\n    F --> U\n    M --> U\n    N --> U\n    O --> U\n    P --> U\n```\n\nThe decision tree above shows the optimal dtype choice based on your data characteristics and memory constraints:\n\n```python\n# Old approach - converts to float\ndf['count'] = df['count'].astype('int64')  # Fails if NaN present\n\n# Better approach - nullable integer\ndf['count'] = df['count'].astype('Int64')  # Capital I, allows NaN\n```\n\n## Memory Optimization with Dtypes\n\nChoosing appropriate dtypes significantly reduces memory consumption:\n\n```python\n# Check memory before optimization\nprint(df.memory_usage(deep=True))\n\n# Optimize: use int8 instead of int64 for small integers\ndf['rating'] = df['rating'].astype('int8')  # Range: -128 to 127\n\n# Use category for repeated text values\ndf['product_type'] = df['product_type'].astype('category')\n\n# Memory reduced by 50-90% with smart dtype choices\nprint(df.memory_usage(deep=True))\n```\n\n## Categorical Data: A Special Case\n\nCategorical dtypes are powerful for columns with limited unique values:\n\n```python\n# Define categories explicitly\ndf['priority'] = pd.Categorical(\n    df['priority'],\n    categories=['low', 'medium', 'high'],\n    ordered=True\n)\n\n# Enables efficient operations and prevents invalid values\ndf['priority'].cat.categories  # View categories\ndf['priority'].value_counts()  # Fast counting\n```\n\n## Best Practices\n\n1. **Inspect first**: Always check dtypes when loading new data\n2. **Convert early**: Fix dtype issues before analysis to prevent errors\n3. **Optimize for scale**: Use categorical and smaller integer types for large datasets\n4. **Use nullable types**: Prefer `Int64` over `int64` when missing values exist\n5. **Validate conversions**: Check for unexpected values after type conversion\n\nProper dtype management prevents bugs, improves performance, and ensures your analysis is built on solid foundations."
                }
            ]
        },
        {
            "block_number": 3,
            "title": "Module 3",
            "sub_blocks": [
                {
                    "title": "Column and Row Selection - Using Bracket Notation, .loc, and .iloc for Precise Data Access",
                    "content": "# Column and row selection - using bracket notation, .loc, and .iloc for precise data access\n\n**Block 3, Sub-block 1**\n\n---\n\n# Column and Row Selection: Bracket Notation, .loc, and .iloc\n\nPrecise data access is fundamental to data manipulation. Pandas provides three primary methods for selecting columns and rows, each suited to different scenarios.\n\n## Bracket Notation: Simple Column Selection\n\nBracket notation is the most straightforward method for selecting single or multiple columns:\n\n```python\n# Select single column (returns Series)\ndf['age']\n\n# Select multiple columns (returns DataFrame)\ndf[['name', 'age', 'salary']]\n```\n\nBracket notation works with column names but cannot directly select rows. It's intuitive for quick column access but limited in flexibility.\n\n## .loc: Label-Based Selection\n\n`.loc` uses row and column labels for selection, making it ideal when you know specific row indices or want to filter by conditions:\n\n```python\n# Select row by label\ndf.loc[0]  # Returns first row if index is 0\n\n# Select rows and columns by labels\ndf.loc[0:2, ['name', 'age']]  # Includes endpoint (unlike slicing)\n\n# Conditional selection\ndf.loc[df['age'] > 30, ['name', 'salary']]\n\n# Select by boolean condition\ndf.loc[df['department'] == 'Sales']\n```\n\n`.loc` is inclusive of endpoints when slicing, differentiating it from Python's standard slicing. It's particularly powerful for conditional filtering, where you pass a boolean Series to filter rows.\n\n## .iloc: Position-Based Selection\n\n`.iloc` uses integer positions (0-based indexing) regardless of row labels, useful when you need specific positions:\n\n```python\n# Select by position\ndf.iloc[0]  # First row\ndf.iloc[0:3]  # First three rows (excludes endpoint)\n\n# Select rows and columns by position\ndf.iloc[0:5, [0, 2, 4]]  # First 5 rows, columns at positions 0, 2, 4\n\n# Negative indexing\ndf.iloc[-1]  # Last row\ndf.iloc[:, -1]  # Last column\n```\n\n`.iloc` follows standard Python slicing conventions (exclusive of endpoints) and supports negative indexing.\n\n## Comparison and Selection Guide\n\nThe following decision tree helps you choose the right selection method:\n\n```mermaid\ngraph TD\n    A[\"Need to Select Data?\"] --> B{\"Selection Type?\"}\n    \n    B -->|Label-based| C{\"Know Column/Row<br/>Names?\"}\n    B -->|Position-based| D{\"Know Exact<br/>Position?\"}\n    B -->|Condition-based| E[\"Use Boolean<br/>Indexing\"]\n    \n    C -->|Yes| F[\"Use .loc[]\"]\n    C -->|No| G[\"Use Bracket<br/>Notation\"]\n    \n    D -->|Yes| H[\"Use .iloc[]\"]\n    D -->|No| I[\"Use .loc[] with<br/>Position Logic\"]\n    \n    F --> J[\"Example: df.loc<br/>['row', 'col']\"]\n    G --> K[\"Example: df<br/>['column']\"]\n    H --> L[\"Example: df.iloc<br/>[0, 1]\"]\n    E --> M[\"Example: df<br/>[df > 5]\"]\n```\n\n| Method | Use Case | Endpoint Behavior | Example |\n|--------|----------|-------------------|----------|\n| **Bracket** | Quick column access | N/A | `df['age']` |\n| **.loc** | Label-based, conditions | Inclusive | `df.loc[df['age'] > 30]` |\n| **.iloc** | Position-based access | Exclusive | `df.iloc[0:5, 1:3]` |\n\n## Practical Examples\n\n**Scenario 1: Get employees over 30 with specific columns**\n```python\ndf.loc[df['age'] > 30, ['name', 'department']]\n```\n\n**Scenario 2: Get first 10 rows, first 3 columns**\n```python\ndf.iloc[0:10, 0:3]\n```\n\n**Scenario 3: Get multiple conditions**\n```python\ndf.loc[(df['age'] > 25) & (df['salary'] > 50000), ['name', 'salary']]\n```\n\n## Key Takeaways\n\n- Use **bracket notation** for simple, single-column access\n- Use **.loc** for label-based selection and conditional filtering\n- Use **.iloc** for position-based access and when indices are non-sequential\n- Combine conditions with `&` (and) and `|` (or), using parentheses for clarity\n- Remember `.loc` endpoints are inclusive; `.iloc` endpoints are exclusive"
                },
                {
                    "title": "Filtering and Boolean Indexing - Selecting Rows Based on Conditions and Multiple Criteria",
                    "content": "# Filtering and boolean indexing - selecting rows based on conditions and multiple criteria\n\n**Block 3, Sub-block 2**\n\n---\n\n# Filtering and Boolean Indexing\n\nFiltering data based on conditions is one of the most fundamental operations in data analysis. Boolean indexing allows you to select rows that meet specific criteria, enabling you to extract meaningful subsets from your data.\n\n## Understanding Boolean Indexing\n\nBoolean indexing works by creating a series of True/False values and using it to select corresponding rows. When you apply a condition to a column, pandas evaluates each value and returns a boolean array that you can use as a filter.\n\n```python\nimport pandas as pd\n\ndf = pd.read_csv('sales.csv')\n\n# Create a boolean series\nfilter_mask = df['amount'] > 100\nprint(filter_mask)  # Shows True/False for each row\n\n# Apply the filter\nfiltered_df = df[filter_mask]\n```\n\n## Single Condition Filtering\n\nThe simplest filtering operation uses a single condition:\n\n```python\n# Filter rows where amount is greater than 100\nhigh_sales = df[df['amount'] > 100]\n\n# Filter rows where region equals 'North'\nnorth_region = df[df['region'] == 'North']\n\n# Filter rows where product is in a list\nproducts = df[df['product'].isin(['A', 'B', 'C'])]\n\n# Filter rows with missing values\nmissing_data = df[df['date'].isna()]\n```\n\n## Multiple Conditions with Logical Operators\n\nWhen you need to filter based on multiple criteria, use logical operators: `&` (AND), `|` (OR), and `~` (NOT). The diagram below illustrates how boolean indexing evaluates conditions:\n\n```mermaid\ngraph TD\n    A[Boolean Indexing] --> B[Evaluate Condition]\n    B --> C{Single or<br/>Multiple?}\n    C -->|Single| D[Apply Condition]\n    C -->|Multiple| E[Combine with<br/>Logical Operator]\n    E --> F{Which<br/>Operator?}\n    F -->|AND| G[All True?]\n    F -->|OR| H[Any True?]\n    F -->|NOT| I[Invert Result]\n    G --> J[Return Matching<br/>Elements]\n    H --> J\n    I --> J\n    D --> J\n    J --> K[Result: Boolean<br/>Array/Mask]\n```\n\n**Important**: Always use parentheses around each condition when combining multiple filters.\n\n```python\n# AND operator - both conditions must be true\nhigh_sales_north = df[(df['amount'] > 100) & (df['region'] == 'North')]\n\n# OR operator - at least one condition must be true\nspecial_cases = df[(df['region'] == 'North') | (df['amount'] > 500)]\n\n# NOT operator - exclude matching rows\nexclude_south = df[~(df['region'] == 'South')]\n\n# Complex conditions\nresult = df[\n    ((df['amount'] > 100) & (df['region'] == 'North')) |\n    ((df['product'] == 'Premium') & (df['quantity'] > 5))\n]\n```\n\n## Practical Filtering Examples\n\n**Scenario 1**: Find all orders over $500 from the past month that haven't been shipped.\n\n```python\nfrom datetime import datetime, timedelta\n\nrecent_date = datetime.now() - timedelta(days=30)\n\npending_orders = df[\n    (df['amount'] > 500) & \n    (df['order_date'] > recent_date) & \n    (df['status'] == 'pending')\n]\n```\n\n**Scenario 2**: Identify customers who made purchases in either Q1 or Q2 with amounts between $200-$1000.\n\n```python\nq1_q2_sales = df[\n    ((df['quarter'] == 'Q1') | (df['quarter'] == 'Q2')) &\n    (df['amount'] >= 200) &\n    (df['amount'] <= 1000)\n]\n```\n\n## Best Practices\n\n- **Use parentheses**: Each condition must be wrapped in parentheses when combining multiple filters\n- **Avoid chaining**: Don't use `and`/`or` keywords; use `&`/`|` operators instead\n- **Check your logic**: Test filters with `df[filter].shape` to verify row counts\n- **Store filters**: For complex conditions, save the boolean mask as a variable for clarity\n- **Combine with selections**: Filter rows and select columns in one operation: `df[(df['amount'] > 100)][['name', 'amount']]`\n\n## Performance Tip\n\nFor very large datasets, boolean indexing is highly efficient. However, when applying multiple filters, consider the order\u2014filter the most restrictive condition first to reduce data size early.\n\n```python\n# Better: restrictive filter first\nresult = df[(df['amount'] > 1000) & (df['region'] == 'North')]\n\n# Less efficient: broader filter first\nresult = df[(df['region'] == 'North') & (df['amount'] > 1000)]\n```"
                },
                {
                    "title": "Basic Transformations - Applying Functions, Creating New Columns, and Simple Calculations",
                    "content": "# Basic transformations - applying functions, creating new columns, and simple calculations\n\n**Block 3, Sub-block 3**\n\n---\n\n# Basic Transformations: Applying Functions, Creating New Columns, and Simple Calculations\n\n## Overview\n\nBasic transformations are operations that modify or enhance your data by applying functions, creating derived columns, or performing calculations. These operations form the backbone of data preparation and are essential for converting raw data into meaningful insights.\n\n## Applying Functions to Columns\n\nFunctions allow you to perform consistent operations across entire columns of data. This is more efficient than manual row-by-row processing.\n\n### Using Built-in Functions\n\nMost data manipulation libraries provide built-in functions for common operations:\n\n```python\nimport pandas as pd\n\n# Create sample dataset\ndf = pd.DataFrame({\n    'name': ['Alice', 'Bob', 'Charlie'],\n    'salary': [50000, 65000, 55000],\n    'department': ['Sales', 'IT', 'Sales']\n})\n\n# Apply built-in functions\ndf['salary_rounded'] = df['salary'].round(-2)  # Round to nearest hundred\ndf['name_upper'] = df['name'].str.upper()       # Convert to uppercase\ndf['salary_doubled'] = df['salary'] * 2         # Multiply values\n```\n\n### Custom Functions with apply()\n\nFor more complex logic, create custom functions and apply them to columns:\n\n```python\ndef categorize_salary(salary):\n    if salary < 55000:\n        return 'Junior'\n    elif salary < 70000:\n        return 'Mid-level'\n    else:\n        return 'Senior'\n\ndf['level'] = df['salary'].apply(categorize_salary)\n```\n\n## The Transformation Pipeline\n\nThe diagram below illustrates how data flows through the transformation process, from raw data through function application, column creation, calculations, and finally to processed output:\n\n```mermaid\ngraph TD\n    A[\"\ud83d\udcca Raw Data<br/>Original Dataset\"] --> B[\"\ud83d\udd27 Apply Functions<br/>Clean & Transform\"]\n    B --> C[\"\u2795 Create Columns<br/>Derive New Fields\"]\n    C --> D[\"\ud83d\udcc8 Calculate<br/>Aggregates\"]\n    D --> E[\"\u2705 Final Output<br/>Processed Data\"]\n    \n    B -.->|Example: Remove nulls| B1[\"Clean Values\"]\n    C -.->|Example: salary \u00d7 1.1| C1[\"Bonus Column\"]\n    D -.->|Example: SUM, AVG| D1[\"Summary Stats\"]\n    \n    B1 -.-> C\n    C1 -.-> D\n    D1 -.-> E\n```\n\n## Creating New Columns\n\nNew columns are derived from existing data through calculations or transformations. This enriches your dataset without modifying original values.\n\n### Simple Arithmetic Operations\n\n```python\n# Create columns from arithmetic\ndf['bonus'] = df['salary'] * 0.10        # 10% bonus\ndf['total_comp'] = df['salary'] + df['bonus']  # Total compensation\n```\n\n### Conditional Column Creation\n\n```python\n# Create column based on conditions\ndf['high_earner'] = df['salary'] > 60000\ndf['bonus_tier'] = pd.cut(df['salary'], \n                           bins=[0, 55000, 70000, float('inf')],\n                           labels=['Standard', 'Enhanced', 'Premium'])\n```\n\n## Simple Calculations\n\nCalculations aggregate or summarize data, providing insights at different levels.\n\n### Aggregation Functions\n\n```python\n# Calculate summary statistics\ntotal_salary = df['salary'].sum()\naverage_salary = df['salary'].mean()\nmax_salary = df['salary'].max()\n\n# Group and calculate\nby_department = df.groupby('department')['salary'].agg(['sum', 'mean', 'count'])\n```\n\n### Cumulative and Rolling Calculations\n\n```python\n# Cumulative sum (useful for running totals)\ndf['cumulative_salary'] = df['salary'].cumsum()\n\n# Rolling average (smoothing trends)\ndf['salary_ma'] = df['salary'].rolling(window=2).mean()\n```\n\n## Best Practices\n\n**Preserve Original Data**: Create new columns rather than overwriting originals\u2014this maintains data lineage.\n\n**Use Vectorized Operations**: Apply functions to entire columns instead of looping through rows for better performance.\n\n**Document Transformations**: Add comments explaining the logic, especially for complex calculations.\n\n**Validate Results**: Always check a few rows to ensure transformations worked as expected:\n\n```python\nprint(df.head())  # View first few rows\nprint(df.dtypes)  # Check data types\nprint(df.describe())  # Get summary statistics\n```\n\n## Common Pitfalls\n\n- **Type Mismatches**: Ensure data types are compatible before operations\n- **Missing Values**: Functions may fail on NaN values\u2014use `.fillna()` or `.dropna()` first\n- **Unintended Broadcasting**: Be careful with operations on different-sized arrays\n\n## Summary\n\nMastering basic transformations\u2014applying functions, creating columns, and performing calculations\u2014enables you to prepare data efficiently. These skills form the foundation for more advanced data manipulation and analysis tasks."
                },
                {
                    "title": "Sorting and Ranking - Organizing Data by Values and Handling Ties",
                    "content": "# Sorting and ranking - organizing data by values and handling ties\n\n**Block 3, Sub-block 4**\n\n---\n\n# Sorting and Ranking: Organizing Data by Values and Handling Ties\n\nSorting and ranking are fundamental operations for organizing data in meaningful ways. Whether you're analyzing sales figures, student grades, or performance metrics, the ability to arrange data by values and properly handle tied values is essential.\n\n## Understanding Sorting\n\nSorting arranges data in ascending or descending order based on one or more columns. This operation helps identify patterns, find extremes, and prepare data for analysis.\n\n**Key sorting concepts:**\n- **Single column**: Sort by one variable (e.g., alphabetically by name)\n- **Multiple columns**: Apply primary and secondary sort criteria (e.g., sort by department first, then by salary within each department)\n- **Direction**: Ascending (smallest to largest) or descending (largest dddto smallest)\n\n### Practical Example\n\nConsider a dataset of employee performance scores:\n\n```python\nimport pandas as pd\n\nemployees = pd.DataFrame({\n    'Name': ['Alice', 'Bob', 'Charlie', 'Diana', 'Eve'],\n    'Department': ['Sales', 'IT', 'Sales', 'IT', 'HR'],\n    'Score': [85, 92, 85, 88, 90]\n})\n\n# Sort by score (descending)\nemployees.sort_values('Score', ascending=False)\n\n# Sort by Department (ascending), then Score (descending)\nemployees.sort_values(['Department', 'Score'], \n                      ascending=[True, False])\n```\n\n## Understanding Ranking\n\nRanking assigns a position number to each row based on a value. Unlike sorting (which reorders rows), ranking adds a new column indicating relative position. The challenge arises when multiple values are identical\u2014different ranking methods handle ties in distinct ways.\n\n```mermaid\ngraph TD\n    A[\"Dataset with Ties<br/>Scores: 95,90,90,85,85,85,80\"] --> B[\"Ranking Method Selection\"]\n    \n    B --> C[\"Standard Ranking\"]\n    B --> D[\"Dense Ranking\"]\n    B --> E[\"Ordinal Ranking\"]\n    \n    C --> C1[\"Rank 1: Score 95\"]\n    C1 --> C2[\"Rank 2-3: Score 90<br/>Skip to Rank 4\"]\n    C2 --> C3[\"Rank 4-6: Score 85<br/>Skip to Rank 7\"]\n    C3 --> C4[\"Rank 7: Score 80\"]\n    \n    D --> D1[\"Rank 1: Score 95\"]\n    D1 --> D2[\"Rank 2: Score 90<br/>No gaps\"]\n    D2 --> D3[\"Rank 3: Score 85<br/>No gaps\"]\n    D3 --> D4[\"Rank 4: Score 80\"]\n    \n    E --> E1[\"Rank 1: Score 95\"]\n    E1 --> E2[\"Rank 2-3: Score 90<br/>Sequential\"]\n    E2 --> E3[\"Rank 4-6: Score 85<br/>Sequential\"]\n    E3 --> E4[\"Rank 7: Score 80\"]\n    \n    C4 --> F[\"Comparison Result\"]\n    D4 --> F\n    E4 --> F\n    \n    F --> G[\"Standard: Gaps after ties<br/>Dense: No gaps<br/>Ordinal: Sequential assignment\"]\n```\n\n**Ranking methods differ in handling ties:**\n\n| Method | Description | Example (Scores: 85, 92, 85, 88) |\n|--------|-------------|----------------------------------|\n| **Standard** | Tied values receive the same rank; next rank skips | 1, 4, 1, 3 |\n| **Dense** | Tied values receive the same rank; next rank continues sequentially | 1, 3, 1, 2 |\n| **Ordinal** | Each value gets unique rank; ties broken arbitrarily | 1, 4, 2, 3 |\n| **Percent** | Rank as percentile (0-100) | 25, 100, 25, 75 |\n\n### Ranking Implementation\n\n```python\n# Add ranking column (standard method - default)\nemployees['Rank'] = employees['Score'].rank(method='average', ascending=False)\n\n# Dense ranking\nemployees['Dense_Rank'] = employees['Score'].rank(method='dense', ascending=False)\n\n# Ordinal ranking\nemployees['Ordinal_Rank'] = employees['Score'].rank(method='ordinal', ascending=False)\n```\n\n## Handling Ties Effectively\n\nTies occur when multiple values are identical. Your choice of handling method depends on your analysis goals:\n\n- **Standard ranking**: Use when you need to account for all positions (e.g., tournament standings where ties share the same rank)\n- **Dense ranking**: Use for cleaner numbering without gaps (e.g., performance tiers)\n- **Ordinal ranking**: Use when you must assign unique positions (e.g., determining promotion eligibility)\n- **Percent ranking**: Use for percentile-based comparisons\n\n## Best Practices\n\n1. **Combine sorting and ranking**: Sort first for readability, then apply ranking to understand relative positions\n2. **Document tie-breaking rules**: Clearly specify which ranking method you're using and why\n3. **Consider context**: In sports, standard ranking is typical; in performance reviews, dense ranking may be clearer\n4. **Validate results**: Always verify that ties are handled as intended\n5. **Use multiple sort keys**: Apply secondary sort criteria to break ties consistently\n\n## Common Use Cases\n\n- **Leaderboards**: Rank scores with standard method to show position gaps\n- **Percentile analysis**: Use percent ranking to identify top performers\n- **Data exploration**: Sort by multiple columns to discover patterns\n- **Report generation**: Sort before presenting to stakeholders for clarity\n\nMastering sorting and ranking transforms raw data into organized, actionable information."
                }
            ]
        }
    ]
},
    'course_1': {
        title: 'Mastering Python Architecture',
        topic: 'Python Architecture',
        blocks: [
            {
                block_number: 1,
                title: "Pattern Fundamentals",
                sub_blocks: [
                     {
                        title: "Overview",
                        content: `
# Comprehensive Guide to Python Architecture

## Key Concepts in Design Patterns
Design patterns are typical solutions to common problems in software design.
` 
                     }
                ]
            }
        ]
    },
    'course_finance': {
        title: 'Startup Financial Strategy',
        topic: 'Finance',
        blocks: [
            {
                block_number: 1,
                title: "Unit Economics",
                description: "Understanding CAC, LTV, and Payback Periods.",
                sub_blocks: [
                    {
                        title: "The Golden Ratio",
                        content: `
### LTV:CAC Ratio
For a healthy SaaS business, your Lifetime Value (LTV) should be at least **3x** your Customer Acquisition Cost (CAC).

If your LTV is **$1200** and your CAC is **$200**, you have a healthy 6:1 ratio.

The visual component on the right will detect these dollar values automatically.
                        `
                    },
                    {
                        title: "Growth Metrics",
                        content: `
### Month-over-Month Growth
Investors want to see consistent compounding growth.

If you are growing at **15.5%** MoM, you will double your revenue in less than 5 months. 
                        `
                    }
                ]
            },
            {
                block_number: 2,
                title: "Fundraising Fundamentals",
                description: "How to pitch and close.",
                sub_blocks: [
                    {
                        title: "The Pitch Deck",
                        content: `---
# The Problem
Existing solutions are too slow and expensive.

---
# The Solution
Our AI-driven engine reduces cost by **90%** and increases speed by **10x**.

---
# The Ask
We are raising **$2.5M** at a **$15M** valuation.
` 
                    }
                ]
            }
        ]
    },
    'course_photo': {
        title: 'Visual Storytelling Masterclass',
        topic: 'Photography',
        blocks: [
            {
                block_number: 1,
                title: "The Exposure Triangle",
                description: "Balancing Aperture, Shutter, and ISO.",
                sub_blocks: [
                    {
                        title: "Interactive Guide",
                        content: `
# 1. Aperture (f-stop)
Controls depth of field.
- **Large Aperture (f/1.8)**: Blurry background (Bokeh).
- **Small Aperture (f/16)**: Everything in focus.

---
# 2. Shutter Speed
Controls motion blur.
- **Fast (1/1000)**: Freezes sports action.
- **Slow (1/30)**: Smooths water flow.

---
# 3. ISO
Controls light sensitivity (and grain).
- **ISO 100**: Crisp, clean, outdoors.
- **ISO 3200**: Grainy, low-light, indoors.
                        ` 
                    },
                    {
                        title: "Camera Settings Simulation",
                        content: `
\`\`\`javascript
const cameraSettings = {
  mode: 'manual',
  aperture: 2.8,
  shutterSpeed: '1/250',
  iso: 400
};

function takePhoto(settings) {
  if (settings.shutterSpeed < '1/60' && !tripod) {
    return 'Blurry Image Warning';
  }
  return 'Capture Success';
}
\`\`\`
                        `
                    }
                ]
            }
        ]
    },
    'course_sys': {
        title: 'Scalable System Architecture',
        topic: 'System Design',
        blocks: [
            {
                block_number: 1,
                title: "Data Flow Architecture",
                description: "How data moves through a distributed system.",
                sub_blocks: [
                     {
                        title: "User Request Flow",
                        content: `
### Request Lifecycle
Understanding how a user action propagates through the backend stack.

Browser -> CDN -> Load Balancer -> Web Server -> Redis Cache -> SQL Database

The system automatically visualizes this flow above.
                        `
                     },
                     {
                        title: "Microservices Config",
                         content: `
\`\`\`yaml
services:
  order-service:
    image: order-service:v2
    ports: ["8080:8080"]
    depends_on:
      - rabbitmq
      - postgres
\`\`\`
                         `
                     }
                ]
            }
        ]
    }
};

const MOCK_SCOPING_DATA = {
  course_1: {
    user_request: 'I want to learn advanced python patterns like singleton, factory, etc.',
    clarifications: [
      { question: 'What is your current experience level?', response: 'Intermediate' },
      { question: 'Do you prefer video or text content?', response: 'Text based with code examples' }
    ]
  }
};

// Session state storage (in-memory for the mock session)
let sessionState = {
  courses: [...MOCK_COURSES],
  activeCourseId: null,
  activeThreadId: null, 
  stage: 'idle' 
};

// --- AUTH ---

export const googleAuth = async (credential) => {
  await delay(DELAY_MS);
  return {
    access_token: 'mock_jwt_token',
    user: MOCK_USER
  };
};

export const requestMagicLinkEmail = async (email) => {
  await delay(DELAY_MS);
  return { message: 'Magic link sent' };
};

export const verifyMagicLinkEmail = async (token) => {
  await delay(DELAY_MS);
  return {
    access_token: 'mock_jwt_token',
    user: MOCK_USER
  };
};

export const getCurrentUser = async () => {
    return MOCK_USER;
};

// --- DASHBOARD ---

export const getDashboard = async () => {
  await delay(DELAY_MS);
  return { courses: sessionState.courses };
};

export const deleteCourse = async (courseId) => {
  await delay(DELAY_MS);
  sessionState.courses = sessionState.courses.filter(c => c.course_id !== courseId);
  return { success: true };
};

export const getCourseScopingData = async (courseId) => {
  await delay(DELAY_MS);
  return MOCK_SCOPING_DATA[courseId] || { user_request: 'Sample request context...' };
};

// --- COURSE GENERATION FLOW ---

export const startScoping = async (topic, timeConstraint) => {
  await delay(LONG_DELAY_MS);
  const newCourseId = `course_${Date.now()}`;
  const threadId = `thread_${Date.now()}`;
  
  sessionState.activeCourseId = newCourseId;
  sessionState.activeThreadId = threadId;
  sessionState.stage = 'scoping_questions'; // Fast forward to questions for demo

  return {
    thread_id: threadId,
    status: 'scoping_questions', 
    questions: [
        "What is your primary goal for this course?",
        "Who is the target audience?",
        "Do you have any specific technologies you want to focus on?"
    ]
  };
};

export const submitClarification = async (threadId, answers) => {
  await delay(LONG_DELAY_MS);
  // Simulate moving to proposal after answers
  sessionState.stage = 'scope_proposal';
  
  return {
    status: 'scope_proposal',
    proposed_scope: {
        title: "Custom AI Course Plan",
        description: "A tailored curriculum based on your inputs.",
        modules: ["Module 1: Foundations", "Module 2: Advanced Concepts", "Module 3: Project"]
    }
  };
};

export const editCourseOutline = async (threadId, feedback) => {
    await delay(LONG_DELAY_MS);
    return {
        status: 'scope_proposal',
         proposed_scope: {
            title: "Custom AI Course Plan (Revised)",
            description: "A tailored curriculum based on your inputs. Updated with feedback.",
            modules: ["Module 1: Foundations", "Module 2: Advanced Concepts", "Module 3: Project", "Module 4: Bonus"]
        },
        negotiation_round: 2
    };
};


export const approveScope = async (threadId) => {
    await delay(DELAY_MS);
    // Move to planning
    const newCourse = {
        course_id: sessionState.activeCourseId,
        user_id: MOCK_USER.id,
        topic: "New Generated Course",
        title: "AI Generated Course",
        current_stage: 'agent_planning',
        blocks_total: 5,
        blocks_completed: 0,
        created_at: new Date().toISOString()
    };
    sessionState.courses.unshift(newCourse);

    return {
        course_id: sessionState.activeCourseId,
        scoping_output: "Finalized scope data..."
    };
};

export const startCoursePlanning = async (courseId, scopingOutput) => {
    await delay(DELAY_MS);
    return { success: true };
};

export const getCourseStatus = async (courseId) => {
    await delay(500); // Fast poling
    // Return mock status based on implicit state or random progression for demo
    // For now, let's just say if we are in planning, we move to completed
    
    // In a real mock, we'd use a state machine. 
    // For this UI demo, responding with 'completed' or 'generating' is key.
    
    return {
        status: 'completed', // Jump to completed for immediate satisfaction in demo? 
                             // Or 'content_generation' if we want to show progress
        blocks_completed: 2,
        blocks_total: 5,
        current_block_title: "Generating Module 2...",
        outline: {
            title: "AI Generated Course",
            blocks: [
                { id: 1, title: "Introduction", status: "completed" },
                { id: 2, title: "Core Concepts", status: "generating" },
                { id: 3, title: "Advanced Topics", status: "pending" }
            ]
        }
    };
};

export const startContentGeneration = async (courseId) => {
    await delay(DELAY_MS);
    return { success: true };
};

export const getCourseContent = async (courseId) => {
    await delay(DELAY_MS);
    const course = COURSE_DATA[courseId];
    if (course) {
        return {
            id: courseId,
            title: course.title,
            sub_blocks: course.blocks[0].sub_blocks.map((sb, i) => ({
                id: `sb_${i}`,
                title: sb.title,
                content: sb.content
            }))
        };
    }

    return {
        id: courseId,
        title: "AI Generated Course",
        sub_blocks: [
            {
                id: "sb_1",
                title: "Introduction",
                content: "# Welcome to your course\n\nThis is AI generated content."
            }
        ]
    };
};

export const getContentStatus = async (courseId) => {
    if (COURSE_DATA[courseId]) {
        const blocks = {};
        COURSE_DATA[courseId].blocks.forEach(b => {
            blocks[b.block_number] = { 
                status: 'completed', 
                title: b.title, 
                has_content: true,
                sub_blocks: b.sub_blocks 
            };
        });
        return {
            blocks,
            completed_blocks: COURSE_DATA[courseId].blocks.length,
            total_blocks: COURSE_DATA[courseId].blocks.length
        };
    }

    // Default Fallback
    return {
        blocks: {
            '1': { status: 'completed', title: 'Introduction', has_content: true },
            '2': { status: 'generating', title: 'Core Concepts', has_content: false }
        },
        completed_blocks: 1,
        total_blocks: 2
    };
};

export const getBlockContent = async (courseId, blockNumber) => {
    // Check our rich demo data first
    if (COURSE_DATA[courseId]) {
        // Find the block
        const block = COURSE_DATA[courseId].blocks.find(b => b.block_number === parseInt(blockNumber));
        if (block) {
            return {
                block: {
                    block_number: parseInt(blockNumber),
                    title: block.title,
                    description: block.description || "Course Block",
                    sub_blocks: block.sub_blocks,
                    quiz: { questions: [] } // Default empty quiz
                },
                is_generating: false
            };
        }
    }

    // Fallback for 'course_1' legacy hardcode or others
    return {
        block: {
            block_number: blockNumber,
            title: blockNumber === 1 ? "Pattern Fundamentals" : "Creational Patterns",
            description: "Deep dive into Python architecture patterns.",
            sub_blocks: [
                {
                    title: "Overview",
                    content: `
# Comprehensive Guide to Python Architecture

## Key Concepts in Design Patterns
Design patterns are typical solutions to common problems in software design. Each pattern is like a blueprint that you can customize to solve a particular design problem in your code.

### Important Takeaways
- **Patterns are not algorithms**: They are higher-level descriptions of a solution.
- **Language Independence**: Patterns can be implemented in almost any object-oriented language.

## Practical Strategy for Implementation
When implementing a pattern, start by analyzing the problem domain. Don't rush into coding.

1. **Identify the problem**: Understand what you are trying to solve.
2. **Select the pattern**: Choose the pattern that best fits the problem.
3. **Adapt it**: Modify the pattern to fit your specific constraints.

## Common Mistakes to Avoid
Many developers try to force a pattern where it doesn't fit. This is often called "Patternitis".

> "If all you have is a hammer, everything looks like a nail."

**Warning**: Over-engineering can lead to complex, unmaintainable code.

## Example: The Singleton Pattern
Here is a Python example of a thread-safe Singleton.

\`\`\`python
import threading

class Singleton:
    _instance = None
    _lock = threading.Lock()

    def __new__(cls):
        with cls._lock:
            if cls._instance is None:
                cls._instance = super().__new__(cls)
        return cls._instance
\`\`\`
                    `
                },
                {
                    title: "History",
                    content: "## A Brief History\n\nFrom Turing to transformers..."
                }
            ],
            quiz: {
                questions: [
                    {
                        question: "What is AI?",
                        options: ["Artificial Intelligence", "Apple Inc", "Alien Invasion", "All Imports"],
                        correct_answer: 0
                    }
                ]
            }
        },
        is_generating: blockNumber === 2
    };
};


export const getCourse = async (courseId) => {
    await delay(DELAY_MS);
    
    // Check rich map
    if (COURSE_DATA[courseId]) {
        return {
            course_id: courseId,
            title: COURSE_DATA[courseId].title,
            topic: COURSE_DATA[courseId].topic,
            course_outline: {
                title: COURSE_DATA[courseId].title,
                learning_blocks: COURSE_DATA[courseId].blocks.map(b => ({
                    block_number: b.block_number,
                    title: b.title,
                    sub_blocks: b.sub_blocks.map(sb => sb.title),
                    preview: b.description || "Course content module"
                }))
            }
        };
    }

    // Default Fallback
    return {
        course_id: courseId,
        title: "Advanced Python Design Patterns",
        topic: "Python Architecture",
        course_outline: {
            title: "Mastering Python Architecture",
            learning_blocks: [
                {
                    block_number: 1,
                    title: "Pattern Fundamentals",
                    sub_blocks: ["Overview", "History"],
                    preview: "Introduction to design patterns in Python."
                },
                {
                    block_number: 2,
                    title: "Creational Patterns",
                    sub_blocks: ["Singleton", "Factory"],
                    preview: "Deep dive into object creation."
                }
            ]
        }
    };
};

// Placeholder exports for other used functions
export const updateBlock = async () => ({});
export const deleteBlock = async () => ({});
export const deleteSubBlock = async () => ({});
export const updateSubBlock = async () => ({});
export const editBlock = async () => ({});
export const generateMoreContent = async () => ({});

export const submitQuiz = async (courseId, blockNumber, answers) => {
    await delay(DELAY_MS);
    return {
        score: 100,
        explanations: ["Correct!", "Correct!", "Correct!"],
        passed: true
    };
};

export const askCoach = async (payload) => {
    await delay(DELAY_MS);
    return {
        answer: "That's a great question! Based on the context, this concept refers to utilizing design patterns to solve recurring architectural problems."
    };
};

export const generateExercise = async (courseId, blockNumber) => {
    await delay(DELAY_MS);
    return {
        problem_description: "Implement a Factory method that creates different types of animals.",
        starter_code: "class Animal:\n    pass\n\nclass Dog(Animal):\n    pass\n\nclass Cat(Animal):\n    pass\n\ndef create_animal(type):\n    # Your code here\n    pass"
    };
};

export const evaluateCode = async (courseId, blockNumber, code) => {
    await delay(LONG_DELAY_MS);
    return {
        feedback: "Great job! Your implementation correctly handles the object creation logic.",
        strengths: ["Clean code", "Correct usage of inheritance"],
        improvements: ["Add error handling for unknown types"],
        passed: true
    };
};

export const uploadAttachment = async () => {
    await delay(DELAY_MS);
    return {
        url: "https://via.placeholder.com/300",
        markdown: "![Uploaded Image](https://via.placeholder.com/300)"
    };
};

export const listAttachments = async () => [];
export const deleteAttachment = async () => ({ success: true });
export const editSubBlockContent = async () => ({ success: true });

