// Wait for DOM to be ready before loading customers
document.addEventListener('DOMContentLoaded', function() {
    loadCustomer();
});

function loadCustomer() {
    const customerTable = document.getElementById("tblCustomers");
    
    // Show loading message
    customerTable.innerHTML = `
        <caption>2025 Customers</caption>
        <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Address</th>
            <th>Salary</th>
        </tr>
        <tr>
            <td colspan="4" class="text-center">Loading customers...</td>
        </tr>
    `;

    fetch("http://localhost:8080/customer/get-all", {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        mode: 'cors' // Enable CORS
    })
        .then(res => {
            if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
            }
            return res.json();
        })
        .then(data => {
            console.log('Customers loaded:', data);
            let tableRow = `
                <caption>2025 Customers</caption>
                <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Address</th>
                    <th>Salary</th>
                </tr>
            `;

            if (Array.isArray(data) && data.length > 0) {
                data.forEach(customer => {
                    tableRow += `
                    <tr>
                        <td>${customer.id || 'N/A'}</td>
                        <td>${customer.name || 'N/A'}</td>
                        <td>${customer.address || 'N/A'}</td>
                        <td>${customer.salary || 'N/A'}</td>
                    </tr>
                    `;
                });
            } else {
                tableRow += `
                <tr>
                    <td colspan="4" class="text-center">No customers found</td>
                </tr>
                `;
            }

            customerTable.innerHTML = tableRow;
        })
        .catch(error => {
            console.error('Error loading customers:', error);
            customerTable.innerHTML = `
                <caption>2025 Customers</caption>
                <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Address</th>
                    <th>Salary</th>
                </tr>
                <tr>
                    <td colspan="4" class="text-center text-danger">Error loading customers: ${error.message}</td>
                </tr>
            `;
        });
}

function addCustomer() {
    // Get input values
    const name = document.getElementById("txtName").value.trim();
    const address = document.getElementById("txtAddress").value.trim();
    const salary = document.getElementById("txtSalary").value.trim();

    // Validate inputs
    if (!name || !address || !salary) {
        alert('Please fill in all fields');
        return;
    }

    if (isNaN(salary) || parseFloat(salary) <= 0) {
        alert('Please enter a valid salary amount');
        return;
    }

    const customer = {
        name: name,
        address: address,
        salary: parseFloat(salary)
    };

    console.log('Sending customer data:', customer);

    // Show loading state
    const addButton = document.querySelector('button[type="submit"], input[value="Add"]');
    if (addButton) {
        addButton.disabled = true;
        addButton.textContent = 'Adding...';
    }

    // Simple fetch with better error handling
    fetch("http://localhost:8080/customer/add", {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(customer)
    })
    .then(response => {
        console.log('Response status:', response.status);
        console.log('Response headers:', response.headers);
        
        if (!response.ok) {
            throw new Error(`Server returned ${response.status}: ${response.statusText}`);
        }
        
        // Try to get response text first
        return response.text();
    })
    .then(responseText => {
        console.log('Raw response:', responseText);
        
        // Try to parse as JSON if there's content
        let result;
        if (responseText && responseText.trim()) {
            try {
                result = JSON.parse(responseText);
            } catch (e) {
                console.log('Response is not JSON, treating as success');
                result = { message: responseText };
            }
        } else {
            result = { success: true, message: 'Customer added successfully' };
        }
        
        console.log('Customer added successfully:', result);
        alert('Customer added successfully!');
        
        // Clear the form after successful addition
        document.getElementById("txtName").value = "";
        document.getElementById("txtAddress").value = "";
        document.getElementById("txtSalary").value = "";
        
        // Reload the customer list
        loadCustomer();
    })
    .catch(error => {
        console.error('Error adding customer:', error);
        console.error('Full error details:', error.message);
        
        // More specific error messages
        if (error.message.includes('Failed to fetch')) {
            alert('Error: Cannot connect to server. Please make sure your backend server is running on http://localhost:8080');
        } else if (error.message.includes('NetworkError')) {
            alert('Error: Network error. Please check your connection and make sure the backend server is running.');
        } else {
            alert(`Error adding customer: ${error.message}`);
        }
    })
    .finally(() => {
        // Reset button state
        if (addButton) {
            addButton.disabled = false;
            addButton.textContent = addButton.tagName === 'BUTTON' ? 'Add Customer' : 'Add';
        }
    });
}

// Search functions
function searchCustomerById() {
    const id = document.getElementById("searchId").value.trim();
    if (!id) {
        alert('Please enter a customer ID');
        return;
    }
    
    performSearch(`http://localhost:8080/customer/search-by-id/${id}`, 'ID', id);
}

function searchCustomerByName() {
    const name = document.getElementById("searchName").value.trim();
    if (!name) {
        alert('Please enter a customer name');
        return;
    }
    
    performSearch(`http://localhost:8080/customer/search-by-name/${name}`, 'Name', name);
}

function searchCustomerByAddress() {
    const address = document.getElementById("searchAddress").value.trim();
    if (!address) {
        alert('Please enter an address');
        return;
    }
    
    performSearch(`http://localhost:8080/customer/search-by-address/${address}`, 'Address', address);
}

function searchCustomerBySalary() {
    const salary = document.getElementById("searchSalary").value.trim();
    if (!salary) {
        alert('Please enter a salary amount');
        return;
    }
    
    if (isNaN(salary) || parseFloat(salary) <= 0) {
        alert('Please enter a valid salary amount');
        return;
    }
    
    performSearch(`http://localhost:8080/customer/search-by-salary/${salary}`, 'Salary', salary);
}

function performSearch(url, searchType, searchValue) {
    const customerTable = document.getElementById("tblCustomers");
    const searchResults = document.getElementById("searchResults");
    
    // Show loading message
    if (searchResults) {
        searchResults.innerHTML = `
            <div class="alert alert-info">
                <div class="d-flex align-items-center">
                    <div class="spinner-border spinner-border-sm me-2" role="status">
                        <span class="visually-hidden">Loading...</span>
                    </div>
                    Searching for customers with ${searchType}: ${searchValue}...
                </div>
            </div>
        `;
    }

    const requestOptions = {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        mode: 'cors'
    };

    fetch(url, requestOptions)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.text();
        })
        .then(responseText => {
            console.log('Search response:', responseText);
            
            let data;
            try {
                data = JSON.parse(responseText);
            } catch (e) {
                console.error('Response is not valid JSON:', responseText);
                throw new Error('Invalid response format from server');
            }

            displaySearchResults(data, searchType, searchValue);
        })
        .catch(error => {
            console.error('Error searching customers:', error);
            if (searchResults) {
                searchResults.innerHTML = `
                    <div class="alert alert-danger">
                        <strong>Error:</strong> ${error.message}
                    </div>
                `;
            }
        });
}

function displaySearchResults(data, searchType, searchValue) {
    const searchResults = document.getElementById("searchResults");
    
    if (!searchResults) return;

    let resultsHtml = `
        <div class="card">
            <div class="card-header">
                <h5 class="mb-0">Search Results for ${searchType}: "${searchValue}"</h5>
            </div>
            <div class="card-body">
    `;

    // Handle both single customer and array of customers
    let customers = [];
    if (Array.isArray(data)) {
        customers = data;
    } else if (data && typeof data === 'object') {
        customers = [data];
    }

    if (customers.length > 0) {
        resultsHtml += `
            <div class="table-responsive">
                <table class="table table-striped table-hover">
                    <thead class="table-dark">
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Address</th>
                            <th>Salary</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        customers.forEach(customer => {
            resultsHtml += `
                <tr>
                    <td>${customer.id || 'N/A'}</td>
                    <td>${customer.name || 'N/A'}</td>
                    <td>${customer.address || 'N/A'}</td>
                    <td>${customer.salary ? '$' + parseFloat(customer.salary).toLocaleString() : 'N/A'}</td>
                </tr>
            `;
        });

        resultsHtml += `
                    </tbody>
                </table>
            </div>
            <div class="mt-3">
                <span class="badge bg-success">${customers.length} customer(s) found</span>
            </div>
        `;
    } else {
        resultsHtml += `
            <div class="alert alert-warning">
                <i class="fas fa-exclamation-triangle"></i>
                No customers found with ${searchType}: "${searchValue}"
            </div>
        `;
    }

    resultsHtml += `
            </div>
        </div>
    `;

    searchResults.innerHTML = resultsHtml;
}

function clearSearch() {
    // Clear all search inputs
    const searchInputs = ['searchId', 'searchName', 'searchAddress', 'searchSalary'];
    searchInputs.forEach(inputId => {
        const input = document.getElementById(inputId);
        if (input) input.value = '';
    });

    // Clear search results
    const searchResults = document.getElementById("searchResults");
    if (searchResults) {
        searchResults.innerHTML = '';
    }

    // Reload all customers
    loadCustomer();
}

