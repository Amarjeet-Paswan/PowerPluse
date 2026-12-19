const User = require('../models/User');
const Complaint = require('../models/Complaint');
const EnergyReading = require('../models/EnergyReading');

exports.getDashboard = async (req, res) => {
    try {
        // User statistics
        const totalUsers = await User.countDocuments();
        const totalStudents = await User.countDocuments({ role: 'student' });
        const totalTechnicians = await User.countDocuments({ role: 'technician' });

        // Complaint statistics
        const totalComplaints = await Complaint.countDocuments();
        const pendingComplaints = await Complaint.countDocuments({ status: 'Pending' });
        const assignedComplaints = await Complaint.countDocuments({ status: 'Assigned' });
        const inProgressComplaints = await Complaint.countDocuments({ status: 'In Progress' });
        const resolvedComplaints = await Complaint.countDocuments({ status: 'Resolved' });

        // Total energy consumption
        const energyStats = await EnergyReading.aggregate([
            {
                $group: {
                    _id: null,
                    totalUnits: {
                        $sum: {
                            $subtract: ['$currentReading', '$previousReading']
                        }
                    }
                }
            }
        ]);

        const totalEnergyConsumed = energyStats[0]?.totalUnits || 0;

        // Building-wise energy consumption
        const buildingEnergy = await EnergyReading.aggregate([
            {
                $project: {
                    building: 1,
                    units: {
                        $subtract: ['$currentReading', '$previousReading']
                    }
                }
            },
            {
                $group: {
                    _id: '$building',
                    totalUnits: { $sum: '$units' }
                }
            },
            { $sort: { totalUnits: -1 } }
        ]);

        // Monthly energy consumption
        const monthlyEnergy = await EnergyReading.aggregate([
            {
                $project: {
                    month: {
                        $dateToString: {
                            format: '%Y-%m',
                            date: '$createdAt'
                        }
                    },
                    units: {
                        $subtract: ['$currentReading', '$previousReading']
                    }
                }
            },
            {
                $group: {
                    _id: '$month',
                    totalUnits: { $sum: '$units' }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        res.render('admin/dashboard', {
            user: req.session.user,

            totalUsers,
            totalStudents,
            totalTechnicians,

            totalComplaints,
            pendingComplaints,
            assignedComplaints,
            inProgressComplaints,
            resolvedComplaints,

            totalEnergyConsumed,
            buildingEnergy,
            monthlyEnergy
        });

    } catch (error) {
        console.log('Admin Dashboard Error:', error);
        res.status(500).send('Unable to load admin dashboard!');
    }
};

exports.getAllComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find()
            .populate('reportedBy', 'name email')
            .populate('assignedTo', 'name email')
            .sort({ createdAt: -1 });

        const technicians = await User.find({
            role: 'technician'
        }).select('name email');

        res.render('admin/complaints', {
            user: req.session.user,
            complaints,
            technicians
        });

    } catch (error) {
        console.log('Fetch All Complaints Error:', error);
        res.status(500).send('Unable to fetch complaints!');
    }
};

exports.assignComplaint = async (req, res) => {
    try {
        const { technicianId } = req.body;
        const complaintId = req.params.id;

        // Validate MongoDB IDs
        if (
            !mongoose.Types.ObjectId.isValid(technicianId) ||
            !mongoose.Types.ObjectId.isValid(complaintId)
        ) {
            return res.status(400).send('Invalid ID!');
        }

        // Verify selected user is a technician
        const technician = await User.findOne({
            _id: technicianId,
            role: 'technician'
        });

        if (!technician) {
            return res.status(400).send('Invalid technician!');
        }

        // Assign only pending and unassigned complaints
        const complaint = await Complaint.findOneAndUpdate(
            {
                _id: complaintId,
                status: 'Pending',
                assignedTo: null
            },
            {
                assignedTo: technician._id,
                status: 'Assigned'
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!complaint) {
            return res.status(400).send(
                'Complaint is already assigned or unavailable!'
            );
        }

        res.redirect('/admin/complaints');

    } catch (error) {
        console.error('Assign Complaint Error:', error);
        res.status(500).send('Unable to assign complaint!');
    }
};

exports.getEnergyReadings = async (req, res) => {
    try {
        const readings = await EnergyReading.find()
            .populate('recordedBy', 'name')
            .sort({ createdAt: -1 });

        // Step 1: Prepare data for the chart
        const chartData = readings.map(reading => ({
            building: reading.building,
            units: reading.currentReading - reading.previousReading,
            date: reading.createdAt.toLocaleDateString()
        }));

        // Step 2: Send data to EJS
        res.render('admin/energy-readings', {
            user: req.session.user,
            readings,
            chartData
        });

    } catch (error) {
        console.log('Energy Reading Error:', error);
        res.status(500).send('Unable to fetch energy readings!');
    }
};


exports.postEnergyReading = async (req, res) => {
    try {
        const {
            building,
            meterNumber,
            previousReading,
            currentReading
        } = req.body;

        // Validate input types
        if (
            typeof building !== 'string' ||
            typeof meterNumber !== 'string' ||
            typeof previousReading !== 'string' ||
            typeof currentReading !== 'string'
        ) {
            return res.status(400).send('Invalid input!');
        }

        const cleanBuilding = building.trim();
        const cleanMeterNumber = meterNumber.trim();

        if (
            !cleanBuilding ||
            !cleanMeterNumber ||
            !previousReading.trim() ||
            !currentReading.trim()
        ) {
            return res.status(400).send('All fields are required!');
        }

        if (
            cleanBuilding.length > 100 ||
            cleanMeterNumber.length > 50
        ) {
            return res.status(400).send('Input is too long!');
        }

        const previous = Number(previousReading);
        const current = Number(currentReading);

        // Validate numerical readings
        if (
            !Number.isFinite(previous) ||
            !Number.isFinite(current) ||
            previous < 0 ||
            current <= previous
        ) {
            return res.status(400).send('Invalid meter readings!');
        }

        // Find latest reading for this meter
        const lastReading = await EnergyReading.findOne({
            building: cleanBuilding,
            meterNumber: cleanMeterNumber
        }).sort({ createdAt: -1 });

        // Check sequential reading
        if (lastReading && previous !== lastReading.currentReading) {
            return res.status(400).send(
                `Previous reading must be ${lastReading.currentReading} kWh`
            );
        }

        // Prevent duplicate current readings
        const duplicate = await EnergyReading.findOne({
            building: cleanBuilding,
            meterNumber: cleanMeterNumber,
            currentReading: current
        });

        if (duplicate) {
            return res.status(400).send('This reading already exists!');
        }

        const reading = new EnergyReading({
            building: cleanBuilding,
            meterNumber: cleanMeterNumber,
            previousReading: previous,
            currentReading: current,
            recordedBy: req.session.user.id
        });

        await reading.save();

        res.redirect('/admin/energy-readings');

    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).send('Invalid energy reading!');
        }

        console.error('Save Energy Reading Error:', error);
        res.status(500).send('Unable to save energy reading!');
    }
};