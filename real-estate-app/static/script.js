// Searchable Location Dropdown
const locationSearch = document.getElementById("location-search");
const locationDropdown = document.getElementById("location-dropdown");
const locationHidden = document.getElementById("location");
const selectOptions = document.querySelectorAll(".select-option");

// Show dropdown when search input is focused
locationSearch.addEventListener("focus", function() {
    locationDropdown.classList.add("active");
});

// Filter locations based on search input
locationSearch.addEventListener("input", function() {
    const searchTerm = this.value.toLowerCase();
    
    selectOptions.forEach(option => {
        const locationName = option.textContent.toLowerCase();
        if (locationName.includes(searchTerm)) {
            option.classList.remove("hidden");
        } else {
            option.classList.add("hidden");
        }
    });
    
    locationDropdown.classList.add("active");
});

// Select location when option is clicked
selectOptions.forEach(option => {
    option.addEventListener("click", function() {
        const value = this.getAttribute("data-value");
        locationSearch.value = this.textContent;
        locationHidden.value = value;
        locationDropdown.classList.remove("active");
    });
});

// Close dropdown when clicking outside
document.addEventListener("click", function(e) {
    if (!locationSearch.contains(e.target) && !locationDropdown.contains(e.target)) {
        locationDropdown.classList.remove("active");
    }
});

// Form Submission
document.getElementById("prediction-form").addEventListener("submit", function (e) {
  e.preventDefault();

  const resultEl = document.getElementById("result");
  const submitBtn = document.querySelector(".predict-btn");
  
  // Show loading state
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Calculating...';
  submitBtn.disabled = true;
  resultEl.classList.remove("show", "success", "error");

  const formData = new FormData(this);

  fetch("/predict", {
    method: "POST",
    body: formData,
  })
    .then((response) => response.json())
    .then((data) => {
      // Reset button
      submitBtn.innerHTML = '<span class="btn-text">Predict Price</span><i class="fas fa-arrow-right"></i>';
      submitBtn.disabled = false;

      if (data.price !== undefined) {
        resultEl.innerHTML = `
          <i class="fas fa-check-circle" style="font-size: 2rem; margin-bottom: 10px; display: block;"></i>
          <div style="font-size: 1.1rem; color: #4a5568; margin-bottom: 5px;">Estimated Price</div>
          <div style="font-size: 1.8rem; font-weight: 700;">₹ ${data.price.toLocaleString()} Lakhs</div>
        `;
        resultEl.classList.add("success", "show");
      } else if (data.error) {
        resultEl.innerHTML = `
          <i class="fas fa-exclamation-circle" style="font-size: 2rem; margin-bottom: 10px; display: block;"></i>
          <div style="font-size: 1rem;">Error: ${data.error}</div>
        `;
        resultEl.classList.add("error", "show");
      }
    })
    .catch((err) => {
      // Reset button
      submitBtn.innerHTML = '<span class="btn-text">Predict Price</span><i class="fas fa-arrow-right"></i>';
      submitBtn.disabled = false;

      resultEl.innerHTML = `
        <i class="fas fa-exclamation-circle" style="font-size: 2rem; margin-bottom: 10px; display: block;"></i>
        <div style="font-size: 1rem;">Failed to connect to server</div>
      `;
      resultEl.classList.add("error", "show");
    });
});

// Add input validation and formatting
document.getElementById("sqft").addEventListener("input", function(e) {
  if (this.value < 0) this.value = 0;
});

document.getElementById("bhk").addEventListener("input", function(e) {
  if (this.value < 1) this.value = 1;
  if (this.value > 10) this.value = 10;
});

document.getElementById("bath").addEventListener("input", function(e) {
  if (this.value < 1) this.value = 1;
  if (this.value > 10) this.value = 10;
});
