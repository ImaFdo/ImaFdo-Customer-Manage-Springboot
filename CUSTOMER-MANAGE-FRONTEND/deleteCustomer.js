let currentCustomer = null;

// Check URL parameters on page load
document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    const customerId = urlParams.get('id');
    
    if (customerId) {
        document.getElementById('customerIdInput').value = customerId;
        searchCustomer();
    }
});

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
                showConfirmationSection();
                clearMessage();
            } else {
                throw new Error(`Customer with ID ${customerId} not found`);
            }
        })
        .catch(error => {
            console.error('Error searching customer:', error);
            hideCustomerSections();
            showMessage(error.message, 'danger');
        });
}

function displayCustomerInfo(customer) {
    const customerDetails = document.getElementById('customerDetails');
    const customerInfoSection = document.getElementById('customerInfoSection');
    
    customerDetails.innerHTML = `
        <h4><i class="fas fa-user-circle"></i> Customer Details</h4>
        <div class="info-row">
            <span class="info-label">
                <i class="fas fa-hashtag"></i> Customer ID:
            </span>
            <span class="info-value">${customer.id}</span>
        </div>
        <div class="info-row">
            <span class="info-label">
                <i class="fas fa-user"></i> Full Name:
            </span>
            <span class="info-value">${customer.name || 'N/A'}</span>
        </div>
        <div class="info-row">
            <span class="info-label">
                <i class="fas fa-map-marker-alt"></i> Address:
            </span>
            <span class="info-value">${customer.address || 'N/A'}</span>
        </div>
        <div class="info-row">
            <span class="info-label">
                <i class="fas fa-dollar-sign"></i> Salary:
            </span>
            <span class="info-value">$${customer.salary ? parseFloat(customer.salary).toLocaleString() : 'N/A'}</span>
        </div>
    `;
    
    customerInfoSection.style.display = 'block';
    
    // Smooth scroll to customer info
    customerInfoSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function showConfirmationSection() {
    const confirmationSection = document.getElementById('confirmationSection');
    confirmationSection.style.display = 'block';
    
    // Add a small delay and scroll to confirmation
    setTimeout(() => {
        confirmationSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 300);
}

function hideCustomerSections() {
    document.getElementById('customerInfoSection').style.display = 'none';
    document.getElementById('confirmationSection').style.display = 'none';
    currentCustomer = null;
}

function confirmDelete() {
    if (!currentCustomer) {
        showMessage('No customer selected for deletion', 'warning');
        return;
    }
    
    // Show loading message
    showMessage('Deleting customer...', 'info');
    
    const requestOptions = {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        mode: 'cors'
    };

    fetch(`http://localhost:8080/customer/delete/${currentCustomer.id}`, requestOptions)
        .then(response => {
            console.log('Delete response status:', response.status);
            
            if (!response.ok) {
                throw new Error(`Failed to delete customer. Server returned ${response.status}: ${response.statusText}`);
            }
            
            return response.text();
        })
        .then(responseText => {
            console.log('Delete response:', responseText);
            
            // Show success message
            showMessage(
                `Customer "${currentCustomer.name}" (ID: ${currentCustomer.id}) has been successfully deleted from the database.`, 
                'success'
            );
            
            // Reset form and hide sections
            document.getElementById('customerIdInput').value = '';
            hideCustomerSections();
            currentCustomer = null;
            
            // Add some celebration effect
            setTimeout(() => {
                const messageSection = document.getElementById('messageSection');
                messageSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 100);
        })
        .catch(error => {
            console.error('Error deleting customer:', error);
            
            // Show specific error messages
            if (error.message.includes('Failed to fetch')) {
                showMessage('Error: Cannot connect to server. Please make sure your backend server is running on http://localhost:8080', 'danger');
            } else if (error.message.includes('NetworkError')) {
                showMessage('Error: Network error. Please check your connection and make sure the backend server is running.', 'danger');
            } else {
                showMessage(`Error deleting customer: ${error.message}`, 'danger');
            }
        });
}

function cancelDelete() {
    if (confirm('Are you sure you want to cancel the deletion? You will need to search for the customer again.')) {
        hideCustomerSections();
        document.getElementById('customerIdInput').value = '';
        clearMessage();
        
        // Scroll back to search section
        document.querySelector('.search-section').scrollIntoView({ behavior: 'smooth', block: 'center' });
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
        <div class="alert ${alertClass} alert-dismissible fade show" role="alert">
            <i class="${icon}"></i>
            <strong>${type.charAt(0).toUpperCase() + type.slice(1)}:</strong> ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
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
    
    // Escape key to cancel
    if (event.key === 'Escape') {
        event.preventDefault();
        cancelDelete();
    }
});

// Add input validation
document.getElementById('customerIdInput').addEventListener('input', function(e) {
    const value = e.target.value;
    
    // Remove any non-numeric characters
    e.target.value = value.replace(/[^0-9]/g, '');
    
    // Clear previous results when input changes
    if (currentCustomer) {
        hideCustomerSections();
        clearMessage();
    }
});
