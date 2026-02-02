let flights = [];
        let bookings = [];
        let passengers = [];

        function switchTab(tabName) {
            const tabs = document.querySelectorAll('.tab');
            const contents = document.querySelectorAll('.tab-content');
            
            tabs.forEach(tab => tab.classList.remove('active'));
            contents.forEach(content => content.classList.remove('active'));
            
            event.target.classList.add('active');
            document.getElementById(tabName).classList.add('active');
            
            if (tabName === 'dashboard') updateDashboard();
        }

        function addFlight() {
            const flight = {
                id: Date.now(),
                flightNumber: document.getElementById('flightNumber').value,
                airline: document.getElementById('airline').value,
                origin: document.getElementById('origin').value,
                destination: document.getElementById('destination').value,
                departureTime: document.getElementById('departureTime').value,
                arrivalTime: document.getElementById('arrivalTime').value,
                totalSeats: parseInt(document.getElementById('totalSeats').value),
                availableSeats: parseInt(document.getElementById('totalSeats').value),
                price: parseFloat(document.getElementById('price').value)
            };

            if (!flight.flightNumber || !flight.airline || !flight.origin || !flight.destination) {
                alert('Please fill in all required fields');
                return;
            }

            flights.push(flight);
            displayFlights();
            updateBookingFlightOptions();
            clearFlightForm();
            updateDashboard();
        }

        function displayFlights() {
            const list = document.getElementById('flightsList');
            if (flights.length === 0) {
                list.innerHTML = '<div class="empty-state">No flights added yet</div>';
                return;
            }

            list.innerHTML = `
                <table>
                    <thead>
                        <tr>
                            <th>Flight Number</th>
                            <th>Airline</th>
                            <th>Route</th>
                            <th>Departure</th>
                            <th>Available Seats</th>
                            <th>Price</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${flights.map(flight => `
                            <tr>
                                <td>${flight.flightNumber}</td>
                                <td>${flight.airline}</td>
                                <td>${flight.origin} → ${flight.destination}</td>
                                <td>${new Date(flight.departureTime).toLocaleString()}</td>
                                <td>${flight.availableSeats}/${flight.totalSeats}</td>
                                <td>$${flight.price}</td>
                                <td><button class="btn btn-delete" onclick="deleteFlight(${flight.id})">Delete</button></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        }

        function deleteFlight(id) {
            if (confirm('Are you sure you want to delete this flight?')) {
                flights = flights.filter(f => f.id !== id);
                displayFlights();
                updateBookingFlightOptions();
                updateDashboard();
            }
        }

        function addPassenger() {
            const passenger = {
                id: Date.now(),
                firstName: document.getElementById('firstName').value,
                lastName: document.getElementById('lastName').value,
                email: document.getElementById('email').value,
                phone: document.getElementById('phone').value,
                passport: document.getElementById('passport').value
            };

            if (!passenger.firstName || !passenger.lastName || !passenger.email) {
                alert('Please fill in all required fields');
                return;
            }

            passengers.push(passenger);
            displayPassengers();
            updateBookingPassengerOptions();
            clearPassengerForm();
            updateDashboard();
        }

        function displayPassengers() {
            const list = document.getElementById('passengersList');
            if (passengers.length === 0) {
                list.innerHTML = '<div class="empty-state">No passengers registered yet</div>';
                return;
            }

            list.innerHTML = `
                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Passport</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${passengers.map(p => `
                            <tr>
                                <td>${p.firstName} ${p.lastName}</td>
                                <td>${p.email}</td>
                                <td>${p.phone}</td>
                                <td>${p.passport}</td>
                                <td><button class="btn btn-delete" onclick="deletePassenger(${p.id})">Delete</button></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        }

        function deletePassenger(id) {
            if (confirm('Are you sure you want to delete this passenger?')) {
                passengers = passengers.filter(p => p.id !== id);
                displayPassengers();
                updateBookingPassengerOptions();
                updateDashboard();
            }
        }

        function addBooking() {
            const flightId = parseInt(document.getElementById('bookingFlight').value);
            const passengerId = parseInt(document.getElementById('bookingPassenger').value);
            const seatNumber = document.getElementById('seatNumber').value;

            if (!flightId || !passengerId || !seatNumber) {
                alert('Please fill in all fields');
                return;
            }

            const flight = flights.find(f => f.id === flightId);
            if (flight.availableSeats <= 0) {
                alert('No seats available on this flight');
                return;
            }

            const booking = {
                id: Date.now(),
                flightId,
                passengerId,
                seatNumber,
                bookingDate: new Date().toISOString()
            };

            bookings.push(booking);
            flight.availableSeats--;
            
            displayBookings();
            displayFlights();
            document.getElementById('seatNumber').value = '';
            updateDashboard();
        }

        function displayBookings() {
            const list = document.getElementById('bookingsList');
            if (bookings.length === 0) {
                list.innerHTML = '<div class="empty-state">No bookings made yet</div>';
                return;
            }

            list.innerHTML = `
                <table>
                    <thead>
                        <tr>
                            <th>Booking ID</th>
                            <th>Flight</th>
                            <th>Passenger</th>
                            <th>Seat</th>
                            <th>Booking Date</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${bookings.map(booking => {
                            const flight = flights.find(f => f.id === booking.flightId);
                            const passenger = passengers.find(p => p.id === booking.passengerId);
                            return `
                                <tr>
                                    <td>#${booking.id}</td>
                                    <td>${flight?.flightNumber || 'N/A'}</td>
                                    <td>${passenger ? `${passenger.firstName} ${passenger.lastName}` : 'N/A'}</td>
                                    <td>${booking.seatNumber}</td>
                                    <td>${new Date(booking.bookingDate).toLocaleDateString()}</td>
                                    <td><button class="btn btn-delete" onclick="deleteBooking(${booking.id})">Cancel</button></td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            `;
        }

        function deleteBooking(id) {
            if (confirm('Are you sure you want to cancel this booking?')) {
                const booking = bookings.find(b => b.id === id);
                const flight = flights.find(f => f.id === booking.flightId);
                if (flight) flight.availableSeats++;
                
                bookings = bookings.filter(b => b.id !== id);
                displayBookings();
                displayFlights();
                updateDashboard();
            }
        }

        function updateBookingFlightOptions() {
            const select = document.getElementById('bookingFlight');
            select.innerHTML = '<option value="">Select a flight</option>' + 
                flights.map(f => `<option value="${f.id}">${f.flightNumber} - ${f.origin} to ${f.destination}</option>`).join('');
        }

        function updateBookingPassengerOptions() {
            const select = document.getElementById('bookingPassenger');
            select.innerHTML = '<option value="">Select a passenger</option>' + 
                passengers.map(p => `<option value="${p.id}">${p.firstName} ${p.lastName}</option>`).join('');
        }

        function updateDashboard() {
            document.getElementById('totalFlights').textContent = flights.length;
            document.getElementById('totalBookings').textContent = bookings.length;
            document.getElementById('totalPassengers').textContent = passengers.length;
        }

        function clearFlightForm() {
            document.getElementById('flightNumber').value = '';
            document.getElementById('airline').value = '';
            document.getElementById('origin').value = '';
            document.getElementById('destination').value = '';
            document.getElementById('departureTime').value = '';
            document.getElementById('arrivalTime').value = '';
            document.getElementById('totalSeats').value = '';
            document.getElementById('price').value = '';
        }

        function clearPassengerForm() {
            document.getElementById('firstName').value = '';
            document.getElementById('lastName').value = '';
            document.getElementById('email').value = '';
            document.getElementById('phone').value = '';
            document.getElementById('passport').value = '';
        }

        updateDashboard();