let currentCustomer = null;

// Check URL parameters on page load
document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    const customerId = urlParams.get('id');
    
    if (customerId) {
        document.getElementById('customerIdInput').value = customerId;
        searchCustomer();
    }
    
    // Add event listeners for form changes
    addFormChangeListeners();
});

function addFormChangeListeners() {
    const formFields = ['updateName', 'updateAddress', 'updateSalary'];
    
    formFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener('input', showChangesPreview);
        }
    });
}

function searchCustomer() {
    const customerId = document.getElementById('customerIdInput').value.trim();
    
    if (!customerId) {
        showMessage('Please enter a customer ID', 'warning');
        return;
    }
    
    if (isNaN(customerId) || parseInt(customerId) <= 0) {
        showMessage('Please enter a valid customer ID (positive number)', 'warning');
        return;
    }
    
    // Show loading message
    showMessage('Searching for customer...', 'info');
    
    const requestOptions = {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        mode: 'cors'
    };

    fetch(`http://localhost:8080/customer/search-by-id/${customerId}`, requestOptions)
        .then(response => {
            if (!response.ok) {
                if (response.status === 404) {
                    throw new Error(`Customer with ID ${customerId} not found`);
                }
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.text();
        })
        .then(responseText => {
            console.log('Search response:', responseText);
            
            let customer;
            try {
                customer = JSON.parse(responseText);
            } catch (e) {
                console.error('Response is not valid JSON:', responseText);
                throw new Error('Invalid response format from server');
            }

            if (customer && customer.id) {
                currentCustomer = customer;
                displayCustomerInfo(customer);
                populateUpdateForm(customer);
                showUpdateFormSection();
                clearMessage();
            } else {
                throw new Error(`Customer with ID ${customerId} not found`);
            }
        })
        .catch(error => {
            console.error('Error searching customer:', error);
            hideUpdateFormSection();
            showMessage(error.message, 'danger');
        });
}

function displayCustomerInfo(customer) {
    const currentInfo = document.getElementById('currentInfo');
    
    currentInfo.innerHTML = `
        <h5><i class="fas fa-user-circle"></i> Current Customer Information</h5>
        <div class="info-item">
            <span class="info-label">Customer ID:</span>
            <span class="info-value">${customer.id}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Name:</span>
            <span class="info-value">${customer.name || 'N/A'}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Address:</span>
            <span class="info-value">${customer.address || 'N/A'}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Salary:</span>
            <span class="info-value">$${customer.salary ? parseFloat(customer.salary).toLocaleString() : 'N/A'}</span>
        </div>
    `;
}

function populateUpdateForm(customer) {
    document.getElementById('updateId').value = customer.id || '';
    document.getElementById('updateName').value = customer.name || '';
    document.getElementById('updateAddress').value = customer.address || '';
    document.getElementById('updateSalary').value = customer.salary || '';
    
    // Hide changes preview initially
    document.getElementById('changesPreview').style.display = 'none';
}

function showUpdateFormSection() {
    const updateFormSection = document.getElementById('updateFormSection');
    updateFormSection.style.display = 'block';
    
    // Smooth scroll to form
    setTimeout(() => {
        updateFormSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 300);
}

function hideUpdateFormSection() {
    document.getElementById('updateFormSection').style.display = 'none';
    currentCustomer = null;
}

function showChangesPreview() {
    if (!currentCustomer) return;
    
    const newName = document.getElementById('updateName').value.trim();
    const newAddress = document.getElementById('updateAddress').value.trim();
    const newSalary = document.getElementById('updateSalary').value.trim();
    
    const changes = [];
    
    if (newName !== currentCustomer.name) {
        changes.push({
            field: 'Name',
            old: currentCustomer.name || 'N/A',
            new: newName || 'N/A'
        });
    }
    
    if (newAddress !== currentCustomer.address) {
        changes.push({
            field: 'Address',
            old: currentCustomer.address || 'N/A',
            new: newAddress || 'N/A'
        });
    }
    
    if (parseFloat(newSalary) !== parseFloat(currentCustomer.salary)) {
        changes.push({
            field: 'Salary',
            old: currentCustomer.salary ? `$${parseFloat(currentCustomer.salary).toLocaleString()}` : 'N/A',
            new: newSalary ? `$${parseFloat(newSalary).toLocaleString()}` : 'N/A'
        });
    }
    
    const changesPreview = document.getElementById('changesPreview');
    const changesContent = document.getElementById('changesContent');
    
    if (changes.length > 0) {
        let changesHTML = '';
        changes.forEach(change => {
            changesHTML += `
                <div class="comparison-item">
                    <strong>${change.field}:</strong>
                    <div>
                        <span class="old-value">${change.old}</span>
                        <i class="fas fa-arrow-right mx-2"></i>
                        <span class="new-value">${change.new}</span>
                    </div>
                </div>
            `;
        });
        
        changesContent.innerHTML = changesHTML;
        changesPreview.style.display = 'block';
    } else {
        changesPreview.style.display = 'none';
    }
}

function updateCustomer() {
    if (!currentCustomer) {
        showMessage('No customer selected for update', 'warning');
        return;
    }
    
    // Get form values
    const id = parseInt(document.getElementById('updateId').value);
    const name = document.getElementById('updateName').value.trim();
    const address = document.getElementById('updateAddress').value.trim();
    const salary = document.getElementById('updateSalary').value.trim();
    
    // Validate inputs
    if (!name || !address || !salary) {
        showMessage('Please fill in all fields', 'warning');
        return;
    }
    
    if (isNaN(salary) || parseFloat(salary) <= 0) {
        showMessage('Please enter a valid salary amount', 'warning');
        return;
    }
    
    // Check if any changes were made
    if (name === currentCustomer.name && 
        address === currentCustomer.address && 
        parseFloat(salary) === parseFloat(currentCustomer.salary)) {
        showMessage('No changes detected. Please modify at least one field to update the customer.', 'warning');
        return;
    }
    
    // Show loading message
    showMessage('Updating customer...', 'info');
    
    // Prepare request data
    const customerData = {
        id: id,
        name: name,
        address: address,
        salary: parseFloat(salary)
    };
    
    console.log('Updating customer with data:', customerData);
    
    const requestOptions = {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify(customerData),
        mode: 'cors'
    };

    fetch("http://localhost:8080/customer/update-customer", requestOptions)
        .then(response => {
            console.log('Update response status:', response.status);
            
            if (!response.ok) {
                throw new Error(`Failed to update customer. Server returned ${response.status}: ${response.statusText}`);
            }
            
            return response.text();
        })
        .then(responseText => {
            console.log('Update response:', responseText);
            
            // Show success message
            showMessage(
                `Customer "${name}" (ID: ${id}) has been successfully updated in the database.`, 
                'success'
            );
            
            // Update current customer data
            currentCustomer = customerData;
            displayCustomerInfo(customerData);
            
            // Hide changes preview
            document.getElementById('changesPreview').style.display = 'none';
            
            // Scroll to success message
            setTimeout(() => {
                document.getElementById('messageSection').scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 100);
        })
        .catch(error => {
            console.error('Error updating customer:', error);
            
            // Show specific error messages
            if (error.message.includes('Failed to fetch')) {
                showMessage('Error: Cannot connect to server. Please make sure your backend server is running on http://localhost:8080', 'danger');
            } else if (error.message.includes('NetworkError')) {
                showMessage('Error: Network error. Please check your connection and make sure the backend server is running.', 'danger');
            } else {
                showMessage(`Error updating customer: ${error.message}`, 'danger');
            }
        });
}

function resetForm() {
    if (!currentCustomer) {
        showMessage('No customer data to reset', 'warning');
        return;
    }
    
    if (confirm('Are you sure you want to reset the form? All your changes will be lost.')) {
        populateUpdateForm(currentCustomer);
        clearMessage();
        
        // Scroll back to form
        document.getElementById('updateFormSection').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

function showMessage(message, type) {
    const messageSection = document.getElementById('messageSection');
    
    let alertClass = 'alert-info';
    let icon = 'fas fa-info-circle';
    
    switch (type) {
        case 'success':
            alertClass = 'alert-success';
            icon = 'fas fa-check-circle';
            break;
        case 'danger':
            alertClass = 'alert-danger';
            icon = 'fas fa-exclamation-triangle';
            break;
        case 'warning':
            alertClass = 'alert-warning';
            icon = 'fas fa-exclamation-circle';
            break;
        case 'info':
        default:
            alertClass = 'alert-info';
            icon = 'fas fa-info-circle';
            break;
    }
    
    messageSection.innerHTML = `
        <div class="card">
            <div class="card-body">
                <div class="alert ${alertClass} alert-dismissible fade show" role="alert">
                    <i class="${icon}"></i>
                    <strong>${type.charAt(0).toUpperCase() + type.slice(1)}:</strong> ${message}
                    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                </div>
            </div>
        </div>
    `;
    
    // Auto-hide info messages after 5 seconds
    if (type === 'info') {
        setTimeout(() => {
            const alert = messageSection.querySelector('.alert');
            if (alert) {
                alert.remove();
            }
        }, 5000);
    }
}

function clearMessage() {
    document.getElementById('messageSection').innerHTML = '';
}

// Add keyboard shortcuts
document.addEventListener('keydown', function(event) {
    // Enter key to search when in input field
    if (event.key === 'Enter' && document.activeElement.id === 'customerIdInput') {
        event.preventDefault();
        searchCustomer();
    }
    
    // Ctrl+S to save/update
    if (event.ctrlKey && event.key === 's') {
        event.preventDefault();
        if (currentCustomer) {
            updateCustomer();
        }
    }
    
    // Escape key to reset
    if (event.key === 'Escape') {
        event.preventDefault();
        resetForm();
    }
});

// Add input validation
document.getElementById('customerIdInput').addEventListener('input', function(e) {
    const value = e.target.value;
    
    // Remove any non-numeric characters
    e.target.value = value.replace(/[^0-9]/g, '');
    
    // Clear previous results when input changes
    if (currentCustomer) {
        hideUpdateFormSection();
        clearMessage();
    }
});

// Add salary validation
document.getElementById('updateSalary').addEventListener('input', function(e) {
    const value = parseFloat(e.target.value);
    
    if (value < 0) {
        e.target.value = '';
        showMessage('Salary cannot be negative', 'warning');
    }
});
