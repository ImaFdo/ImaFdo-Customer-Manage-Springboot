// Wait for DOM to be ready before loading customers
document.addEventListener('DOMContentLoaded', function() {
    loadAllCustomers();
});

function showLoading() {
    document.getElementById('loadingOverlay').style.display = 'flex';
}

function hideLoading() {
    document.getElementById('loadingOverlay').style.display = 'none';
}

function loadAllCustomers() {
    const customerTable = document.getElementById("tblCustomers");
    const customerCount = document.getElementById("customerCount");
    
    showLoading();
    
    // Show loading message in table
    customerTable.innerHTML = `
        <thead>
            <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Address</th>
                <th>Salary</th>
                <th>Actions</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td colspan="5" class="text-center">Loading customers...</td>
            </tr>
        </tbody>
    `;

    const requestOptions = {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        mode: 'cors'
    };

    fetch("http://localhost:8080/customer/get-all", requestOptions)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.text();
        })
        .then(responseText => {
            console.log('Raw response:', responseText);
            
            let data;
            try {
                data = JSON.parse(responseText);
            } catch (e) {
                console.error('Response is not valid JSON:', responseText);
                throw new Error('Invalid response format from server');
            }

            displayCustomers(data, 'All Customers');
        })
        .catch(error => {
            console.error('Error loading customers:', error);
            customerTable.innerHTML = `
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Address</th>
                        <th>Salary</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td colspan="5" class="text-center text-danger">
                            <i class="fas fa-exclamation-triangle"></i> 
                            Error loading customers: ${error.message}
                        </td>
                    </tr>
                </tbody>
            `;
            customerCount.innerHTML = `<i class="fas fa-exclamation-triangle"></i> Error loading customer count`;
        })
        .finally(() => {
            hideLoading();
        });
}

function displayCustomers(data, title) {
    const customerTable = document.getElementById("tblCustomers");
    const customerCount = document.getElementById("customerCount");
    
    let tableHTML = `
        <thead>
            <tr>
                <th><i class="fas fa-hashtag"></i> ID</th>
                <th><i class="fas fa-user"></i> Name</th>
                <th><i class="fas fa-map-marker-alt"></i> Address</th>
                <th><i class="fas fa-dollar-sign"></i> Salary</th>
                <th><i class="fas fa-cogs"></i> Actions</th>
            </tr>
        </thead>
        <tbody>
    `;

    // Handle both single customer and array of customers
    let customers = [];
    if (Array.isArray(data)) {
        customers = data;
    } else if (data && typeof data === 'object') {
        customers = [data];
    }

    if (customers.length > 0) {
        customers.forEach(customer => {
            tableHTML += `
                <tr>
                    <td><strong>${customer.id || 'N/A'}</strong></td>
                    <td>
                        <div class="d-flex align-items-center">
                            <i class="fas fa-user-circle text-primary me-2"></i>
                            ${customer.name || 'N/A'}
                        </div>
                    </td>
                    <td>
                        <div class="d-flex align-items-center">
                            <i class="fas fa-location-dot text-success me-2"></i>
                            ${customer.address || 'N/A'}
                        </div>
                    </td>
                    <td>
                        <span class="badge bg-success fs-6">
                            $${customer.salary ? parseFloat(customer.salary).toLocaleString() : 'N/A'}
                        </span>
                    </td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn btn-sm btn-primary" onclick="viewCustomerDetails(${customer.id})" title="View Details">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn btn-sm btn-warning" onclick="editCustomer(${customer.id})" title="Edit Customer">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-danger" onclick="deleteCustomer(${customer.id})" title="Delete Customer">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });

        customerCount.innerHTML = `<i class="fas fa-users"></i> ${title}: ${customers.length} customer(s) found`;
    } else {
        tableHTML += `
            <tr>
                <td colspan="5" class="text-center">
                    <div class="py-4">
                        <i class="fas fa-inbox fa-3x text-muted mb-3"></i>
                        <h5 class="text-muted">No customers found</h5>
                        <p class="text-muted">Try adjusting your search criteria or add new customers.</p>
                    </div>
                </td>
            </tr>
        `;
        customerCount.innerHTML = `<i class="fas fa-users"></i> ${title}: 0 customers found`;
    }

    tableHTML += `</tbody>`;
    customerTable.innerHTML = tableHTML;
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
    const searchResults = document.getElementById("searchResults");
    
    showLoading();
    
    // Show loading message
    searchResults.innerHTML = `
        <div class="card">
            <div class="card-body">
                <div class="alert alert-info">
                    <div class="d-flex align-items-center">
                        <div class="spinner-border spinner-border-sm me-2" role="status">
                            <span class="visually-hidden">Loading...</span>
                        </div>
                        Searching for customers with ${searchType}: <strong>${searchValue}</strong>...
                    </div>
                </div>
            </div>
        </div>
    `;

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
            displayCustomers(data, `Search Results for ${searchType}: "${searchValue}"`);
        })
        .catch(error => {
            console.error('Error searching customers:', error);
            searchResults.innerHTML = `
                <div class="card">
                    <div class="card-body">
                        <div class="alert alert-danger">
                            <i class="fas fa-exclamation-triangle"></i>
                            <strong>Error:</strong> ${error.message}
                        </div>
                    </div>
                </div>
            `;
        })
        .finally(() => {
            hideLoading();
        });
}

function displaySearchResults(data, searchType, searchValue) {
    const searchResults = document.getElementById("searchResults");
    
    let resultsHtml = `
        <div class="card">
            <div class="card-header bg-info text-white">
                <h5 class="mb-0">
                    <i class="fas fa-search-plus"></i> 
                    Search Results for ${searchType}: "${searchValue}"
                </h5>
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
            <div class="alert alert-success">
                <i class="fas fa-check-circle"></i>
                <strong>Success!</strong> Found ${customers.length} customer(s) matching your search criteria.
            </div>
        `;
    } else {
        resultsHtml += `
            <div class="alert alert-warning">
                <i class="fas fa-exclamation-triangle"></i>
                <strong>No Results:</strong> No customers found with ${searchType}: "${searchValue}"
                <hr>
                <p class="mb-0">Try:</p>
                <ul class="mb-0">
                    <li>Checking your spelling</li>
                    <li>Using different search terms</li>
                    <li>Searching with partial information</li>
                </ul>
            </div>
        `;
    }

    resultsHtml += `</div></div>`;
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
    loadAllCustomers();
}

// Action functions
function viewCustomerDetails(customerId) {
    alert(`View details for customer ID: ${customerId}\n\nThis feature will open a detailed view of the customer.`);
    // You can implement a modal or redirect to a detail page
}

function editCustomer(customerId) {
    if (confirm(`Are you sure you want to edit customer ID: ${customerId}?`)) {
        // Redirect to update page with customer ID
        window.location.href = `updateCustomer.html?id=${customerId}`;
    }
}

function deleteCustomer(customerId) {
    if (confirm(`Are you sure you want to delete customer ID: ${customerId}?\n\nThis action cannot be undone.`)) {
        // Redirect to delete page with customer ID
        window.location.href = `deleteCustomer.html?id=${customerId}`;
    }
}

function exportToCSV() {
    // Get current table data
    const table = document.getElementById("tblCustomers");
    const rows = table.querySelectorAll("tbody tr");
    
    if (rows.length === 0 || rows[0].cells.length < 4) {
        alert('No customer data to export');
        return;
    }

    let csvContent = "ID,Name,Address,Salary\n";
    
    rows.forEach(row => {
        if (row.cells.length >= 4) {
            const id = row.cells[0].textContent.trim();
            const name = row.cells[1].textContent.trim();
            const address = row.cells[2].textContent.trim();
            const salary = row.cells[3].textContent.trim().replace('$', '').replace(',', '');
            
            csvContent += `"${id}","${name}","${address}","${salary}"\n`;
        }
    });

    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `customers_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    alert('Customer data exported successfully!');
}
