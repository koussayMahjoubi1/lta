const mongoose = require("mongoose")

// Get model references directly from mongoose
const getModels = () => {
  const User = mongoose.model("User")
  const Customer = mongoose.model("Customer")
  const Kembyel = mongoose.model("Kembyel")
  const Dependence = mongoose.model("Dependence")
  const OmraBooking = mongoose.model("OmraBooking")
  return { User, Customer, Kembyel, Dependence, OmraBooking }
}

// Helper function to build date query
const buildDateQuery = (filterType, date) => {
  if (!filterType || filterType === "all" || !date) {
    return {}
  }

  const startDate = new Date(date)
  const endDate = new Date(date)

  switch (filterType) {
    case "day":
      endDate.setDate(startDate.getDate() + 1)
      break
    case "week":
      endDate.setDate(startDate.getDate() + 7)
      break
    case "month":
      endDate.setMonth(startDate.getMonth() + 1)
      break
    case "year":
      endDate.setFullYear(startDate.getFullYear() + 1)
      break
    default:
      return {}
  }

  return {
    createdAt: {
      $gte: startDate,
      $lt: endDate,
    },
  }
}

// Helper function to build status query
const buildStatusQuery = (status) => {
  if (!status || status === "all") {
    return {}
  }
  return { status: status }
}

// Helper function to calculate net profits by payment method
const calculateNetProfits = (paymentTypeAmount, dependenceStats) => {
  // Cash net profit (espece)
  const cashNetProfit = (paymentTypeAmount.espece || 0) - (dependenceStats.byStatus.espece?.totalAmount || 0)

  // Check net profit (cheque)
  const checkNetProfit = (paymentTypeAmount.cheque || 0) - (dependenceStats.byStatus.cheque?.totalAmount || 0)

  // Bank net profit (virement)
  const bankNetProfit = (paymentTypeAmount.virement || 0) - (dependenceStats.byStatus.virement?.totalAmount || 0)

  return {
    cashNetProfit,
    checkNetProfit,
    bankNetProfit,
  }
}

// Helper function to initialize dependence stats structure
const initializeDependenceStats = () => {
  return {
    totalAmount: 0,
    count: 0,
    byStatus: {
      cheque: { count: 0, totalAmount: 0 },
      virement: { count: 0, totalAmount: 0 },
      espece: { count: 0, totalAmount: 0 },
      unknown: { count: 0, totalAmount: 0 },
    },
  }
}

// Helper function to initialize payment stats structure
const initializePaymentStats = () => {
  return {
    counts: {
      cheque: 0,
      virement: 0,
      espece: 0,
      traite: 0,
    },
    amounts: {
      cheque: 0,
      virement: 0,
      espece: 0,
      traite: 0,
    },
  }
}

// Helper function to initialize booking type stats
const initializeBookingTypeStats = () => {
  return {
    trips: 0,
    ticket: 0,
    hotel: 0,
    omra: 0,
    transfer: 0,
    "assurance voyage": 0,
  }
}

// Get dependences by status for a specific user
const getDependencesByUserAndStatus = async (req, res) => {
  try {
    const { userId } = req.params
    const { status, filterType, date } = req.query
    const { User, Dependence } = getModels()

    const user = await User.findById(userId)
    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      })
    }

    const dateQuery = buildDateQuery(filterType, date)
    const statusQuery = buildStatusQuery(status)

    const dependences = await Dependence.find({
      user: userId,
      ...dateQuery,
      ...statusQuery,
    }).populate("user")

    const dependenceStats = {
      totalAmount: 0,
      count: dependences.length,
      status: status || "all",
      byStatus: {
        cheque: { count: 0, totalAmount: 0 },
        virement: { count: 0, totalAmount: 0 },
        espece: { count: 0, totalAmount: 0 },
        unknown: { count: 0, totalAmount: 0 },
      },
      dependences: dependences.map((dep) => ({
        id: dep._id,
        totalAmount: dep.totalAmount || 0,
        status: dep.status || "unknown",
        description: dep.description || "",
        createdAt: dep.createdAt,
        user: {
          id: dep.user._id,
          name: dep.user.name || `${dep.user.firstName || ""} ${dep.user.lastName || ""}`.trim(),
        },
      })),
    }

    dependences.forEach((dep) => {
      const amount = dep.totalAmount || 0
      dependenceStats.totalAmount += amount
      const depStatus = dep.status || "unknown"
      if (dependenceStats.byStatus[depStatus]) {
        dependenceStats.byStatus[depStatus].count++
        dependenceStats.byStatus[depStatus].totalAmount += amount
      }
    })

    const result = {
      userId,
      userName: user.name || `${user.firstName || ""} ${user.lastName || ""}`.trim(),
      userCity: user.city || "Unknown",
      filter: filterType || "all",
      date: date || "all",
      status: status || "all",
      dependences: dependenceStats,
      calculatedAt: new Date(),
    }

    res.json({
      success: true,
      data: result,
    })
  } catch (error) {
    console.error("Error getting dependences by user and status:", error)
    res.status(500).json({
      success: false,
      error: "Internal server error",
      message: error.message,
    })
  }
}

// Get dependences by status for a city
const getDependencesByCityAndStatus = async (req, res) => {
  try {
    const { city } = req.params
    const { status, filterType, date } = req.query
    const { User, Dependence } = getModels()

    const usersInCity = await User.find({
      city: { $regex: new RegExp(city, "i") },
    })

    if (usersInCity.length === 0) {
      return res.status(404).json({
        success: false,
        error: "No users found in this city",
      })
    }

    const userIds = usersInCity.map((user) => user._id)
    const dateQuery = buildDateQuery(filterType, date)
    const statusQuery = buildStatusQuery(status)

    const dependences = await Dependence.find({
      user: { $in: userIds },
      ...dateQuery,
      ...statusQuery,
    }).populate("user")

    const dependenceStats = initializeDependenceStats()
    dependenceStats.status = status || "all"
    dependenceStats.count = dependences.length
    dependenceStats.dependences = dependences.map((dep) => ({
      id: dep._id,
      totalAmount: dep.totalAmount || 0,
      status: dep.status || "unknown",
      description: dep.description || "",
      createdAt: dep.createdAt,
      user: {
        id: dep.user._id,
        name: dep.user.name || `${dep.user.firstName || ""} ${dep.user.lastName || ""}`.trim(),
      },
    }))

    dependences.forEach((dep) => {
      const amount = dep.totalAmount || 0
      dependenceStats.totalAmount += amount
      const depStatus = dep.status || "unknown"
      if (dependenceStats.byStatus[depStatus]) {
        dependenceStats.byStatus[depStatus].count++
        dependenceStats.byStatus[depStatus].totalAmount += amount
      }
    })

    const result = {
      city,
      userCount: usersInCity.length,
      users: usersInCity.map((user) => ({
        id: user._id,
        name: user.name || `${user.firstName || ""} ${user.lastName || ""}`.trim(),
        email: user.email || "",
      })),
      filter: filterType || "all",
      date: date || "all",
      status: status || "all",
      dependences: dependenceStats,
      calculatedAt: new Date(),
    }

    res.json({
      success: true,
      data: result,
    })
  } catch (error) {
    console.error("Error getting dependences by city and status:", error)
    res.status(500).json({
      success: false,
      error: "Internal server error",
      message: error.message,
    })
  }
}

// Get all dependences by status
const getAllDependencesByStatus = async (req, res) => {
  try {
    const { status, filterType, date } = req.query
    const { User, Dependence } = getModels()

    const dateQuery = buildDateQuery(filterType, date)
    const statusQuery = buildStatusQuery(status)

    const dependences = await Dependence.find({
      ...dateQuery,
      ...statusQuery,
    }).populate("user")

    const dependenceStats = initializeDependenceStats()
    dependenceStats.status = status || "all"
    dependenceStats.count = dependences.length
    dependenceStats.dependences = dependences.map((dep) => ({
      id: dep._id,
      totalAmount: dep.totalAmount || 0,
      status: dep.status || "unknown",
      description: dep.description || "",
      createdAt: dep.createdAt,
      user: {
        id: dep.user._id,
        name: dep.user.name || `${dep.user.firstName || ""} ${dep.user.lastName || ""}`.trim(),
        city: dep.user.city || "Unknown",
      },
    }))

    dependences.forEach((dep) => {
      const amount = dep.totalAmount || 0
      dependenceStats.totalAmount += amount
      const depStatus = dep.status || "unknown"
      if (dependenceStats.byStatus[depStatus]) {
        dependenceStats.byStatus[depStatus].count++
        dependenceStats.byStatus[depStatus].totalAmount += amount
      }
    })

    // Group by city
    const citiesStats = {}
    dependences.forEach((dep) => {
      const city = dep.user.city || "Unknown"
      if (!citiesStats[city]) {
        citiesStats[city] = initializeDependenceStats()
      }
      const amount = dep.totalAmount || 0
      citiesStats[city].totalAmount += amount
      citiesStats[city].count++
      const depStatus = dep.status || "unknown"
      if (citiesStats[city].byStatus[depStatus]) {
        citiesStats[city].byStatus[depStatus].count++
        citiesStats[city].byStatus[depStatus].totalAmount += amount
      }
    })

    const result = {
      overall: dependenceStats,
      byCity: citiesStats,
      filter: filterType || "all",
      date: date || "all",
      status: status || "all",
      calculatedAt: new Date(),
    }

    res.json({
      success: true,
      data: result,
    })
  } catch (error) {
    console.error("Error getting all dependences by status:", error)
    res.status(500).json({
      success: false,
      error: "Internal server error",
      message: error.message,
    })
  }
}

// Get stats by user (updated to support status filtering and full compatibility)
const getStatsByUser = async (req, res) => {
  try {
    const { userId } = req.params
    const { filterType, date, status } = req.query
    const { User, Kembyel, OmraBooking, Dependence } = getModels()

    const user = await User.findById(userId)
    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      })
    }

    const dateQuery = buildDateQuery(filterType, date)
    const statusQuery = buildStatusQuery(status)

    // Fetch Kembyelas
    const kembyelas = await Kembyel.find({
      user: userId,
      ...dateQuery,
    }).populate("customer")

    let totalKembyelaAmount = 0
    let kembyelaCount = 0

    kembyelas.forEach((kembyel) => {
      kembyelaCount++
      if (kembyel.payments && Array.isArray(kembyel.payments)) {
        kembyel.payments.forEach((payment) => {
          totalKembyelaAmount += payment.amount || 0
        })
      }
    })

    // Fetch Omra Bookings
    const omraBookings = await OmraBooking.find({
      userId,
      ...dateQuery,
    }).populate("customerId")

    let totalBookingAmount = 0
    let totalCredit = 0
    const omraBookingCount = omraBookings.length

    // Initialize tracking objects
    const bookingTypeCount = initializeBookingTypeStats()
    const paymentStats = initializePaymentStats()

    omraBookings.forEach((booking) => {
      totalBookingAmount += booking.totalPrice || 0

      // Count booking type
      if (booking.typeOfService && bookingTypeCount.hasOwnProperty(booking.typeOfService)) {
        bookingTypeCount[booking.typeOfService]++
      }

      let traitePayments = 0
      if (booking.payments && Array.isArray(booking.payments)) {
        booking.payments.forEach((payment) => {
          // Count payment type
          if (payment.method && paymentStats.counts.hasOwnProperty(payment.method)) {
            paymentStats.counts[payment.method]++
            paymentStats.amounts[payment.method] += payment.amount || 0
          }

          if (payment.method === "traite") {
            traitePayments += payment.amount || 0
          }
        })
      }

      const remainingPayment = booking.remainingPayment || 0
      const creditForThisBooking = Math.max(0, remainingPayment - traitePayments)
      totalCredit += creditForThisBooking
    })

    // Fetch Dependencies
    const dependences = await Dependence.find({
      user: userId,
      ...dateQuery,
      ...statusQuery,
    })

    const dependenceStats = initializeDependenceStats()
    dependenceStats.count = dependences.length

    dependences.forEach((dep) => {
      const amount = dep.totalAmount || 0
      dependenceStats.totalAmount += amount
      const depStatus = dep.status || "unknown"
      if (dependenceStats.byStatus[depStatus]) {
        dependenceStats.byStatus[depStatus].count++
        dependenceStats.byStatus[depStatus].totalAmount += amount
      }
    })

    // Calculate net profits by payment method
    const { cashNetProfit, checkNetProfit, bankNetProfit } = calculateNetProfits(paymentStats.amounts, dependenceStats)

    // Calculate overall net profit
    const netProfit = totalBookingAmount - dependenceStats.totalAmount

    const stats = {
      userId,
      userName: user.name || `${user.firstName || ""} ${user.lastName || ""}`.trim(),
      userCity: user.city || "Unknown",
      kembyela: {
        count: kembyelaCount,
        totalAmount: totalKembyelaAmount,
      },
      omraBookings: {
        count: omraBookingCount,
        totalAmount: totalBookingAmount,
        totalCredit: totalCredit,
        byType: bookingTypeCount,
      },
      payments: paymentStats,
      dependences: dependenceStats,
      netProfit,
      cashNetProfit,
      checkNetProfit,
      bankNetProfit,
      filter: filterType || "all",
      date: date || "all",
      status: status || "all",
      calculatedAt: new Date(),
    }

    res.json({
      success: true,
      data: stats,
    })
  } catch (error) {
    console.error("Error getting stats by user:", error)
    res.status(500).json({
      success: false,
      error: "Internal server error",
      message: error.message,
    })
  }
}

// Get stats by user city (updated to support status filtering)
const getStatsByUserCity = async (req, res) => {
  try {
    const { city } = req.params
    const { filterType, date, status } = req.query
    const { User, Kembyel, OmraBooking, Dependence } = getModels()

    const usersInCity = await User.find({
      city: { $regex: new RegExp(city, "i") },
    })

    if (usersInCity.length === 0) {
      return res.status(404).json({
        success: false,
        error: "No users found in this city",
      })
    }

    const userIds = usersInCity.map((user) => user._id)
    const dateQuery = buildDateQuery(filterType, date)
    const statusQuery = buildStatusQuery(status)

    // Fetch Kembyelas
    const kembyelas = await Kembyel.find({
      user: { $in: userIds },
      ...dateQuery,
    }).populate("customer user")

    let totalKembyelaAmount = 0
    let kembyelaCount = 0

    kembyelas.forEach((kembyel) => {
      kembyelaCount++
      if (kembyel.payments && Array.isArray(kembyel.payments)) {
        kembyel.payments.forEach((payment) => {
          totalKembyelaAmount += payment.amount || 0
        })
      }
    })

    // Fetch Omra Bookings
    const omraBookings = await OmraBooking.find({
      userId: { $in: userIds },
      ...dateQuery,
    }).populate("customerId userId")

    let totalBookingAmount = 0
    let totalCredit = 0
    const omraBookingCount = omraBookings.length

    // Initialize tracking objects
    const bookingTypeCount = initializeBookingTypeStats()
    const paymentStats = initializePaymentStats()

    omraBookings.forEach((booking) => {
      totalBookingAmount += booking.totalPrice || 0

      // Count booking type
      if (booking.typeOfService && bookingTypeCount.hasOwnProperty(booking.typeOfService)) {
        bookingTypeCount[booking.typeOfService]++
      }

      let traitePayments = 0
      if (booking.payments && Array.isArray(booking.payments)) {
        booking.payments.forEach((payment) => {
          // Count payment type
          if (payment.method && paymentStats.counts.hasOwnProperty(payment.method)) {
            paymentStats.counts[payment.method]++
            paymentStats.amounts[payment.method] += payment.amount || 0
          }

          if (payment.method === "traite") {
            traitePayments += payment.amount || 0
          }
        })
      }

      const remainingPayment = booking.remainingPayment || 0
      const creditForThisBooking = Math.max(0, remainingPayment - traitePayments)
      totalCredit += creditForThisBooking
    })

    // Fetch Dependencies
    const dependences = await Dependence.find({
      user: { $in: userIds },
      ...dateQuery,
      ...statusQuery,
    })

    const dependenceStats = initializeDependenceStats()
    dependenceStats.count = dependences.length

    dependences.forEach((dep) => {
      const amount = dep.totalAmount || 0
      dependenceStats.totalAmount += amount
      const depStatus = dep.status || "unknown"
      if (dependenceStats.byStatus[depStatus]) {
        dependenceStats.byStatus[depStatus].count++
        dependenceStats.byStatus[depStatus].totalAmount += amount
      }
    })

    // Calculate net profits by payment method
    const { cashNetProfit, checkNetProfit, bankNetProfit } = calculateNetProfits(paymentStats.amounts, dependenceStats)

    // Calculate overall net profit
    const netProfit = totalBookingAmount - dependenceStats.totalAmount

    const stats = {
      city,
      userCount: usersInCity.length,
      users: usersInCity.map((user) => ({
        id: user._id,
        name: user.name || `${user.firstName || ""} ${user.lastName || ""}`.trim(),
        email: user.email || "",
      })),
      kembyela: {
        count: kembyelaCount,
        totalAmount: totalKembyelaAmount,
      },
      omraBookings: {
        count: omraBookingCount,
        totalAmount: totalBookingAmount,
        totalCredit: totalCredit,
        byType: bookingTypeCount,
      },
      payments: paymentStats,
      dependences: dependenceStats,
      netProfit,
      cashNetProfit,
      checkNetProfit,
      bankNetProfit,
      filter: filterType || "all",
      date: date || "all",
      status: status || "all",
      calculatedAt: new Date(),
    }

    res.json({
      success: true,
      data: stats,
    })
  } catch (error) {
    console.error("Error getting stats by city:", error)
    res.status(500).json({
      success: false,
      error: "Internal server error",
      message: error.message,
    })
  }
}

// Get overall stats (updated to support status filtering)
const getAllStats = async (req, res) => {
  try {
    const { filterType, date, status } = req.query
    const { User, Kembyel, OmraBooking, Dependence } = getModels()

    const allUsers = await User.find({})
    const dateQuery = buildDateQuery(filterType, date)
    const statusQuery = buildStatusQuery(status)

    // Fetch Kembyelas
    const kembyelas = await Kembyel.find({ ...dateQuery }).populate("customer user")

    let totalKembyelaAmount = 0
    let kembyelaCount = 0

    kembyelas.forEach((kembyel) => {
      kembyelaCount++
      if (kembyel.payments && Array.isArray(kembyel.payments)) {
        kembyel.payments.forEach((payment) => {
          totalKembyelaAmount += payment.amount || 0
        })
      }
    })

    // Fetch Omra Bookings
    const omraBookings = await OmraBooking.find({ ...dateQuery }).populate("customerId userId")

    let totalBookingAmount = 0
    let totalCredit = 0
    const omraBookingCount = omraBookings.length

    // Initialize tracking objects
    const bookingTypeCount = initializeBookingTypeStats()
    const paymentStats = initializePaymentStats()

    omraBookings.forEach((booking) => {
      totalBookingAmount += booking.totalPrice || 0

      // Count booking type
      if (booking.typeOfService && bookingTypeCount.hasOwnProperty(booking.typeOfService)) {
        bookingTypeCount[booking.typeOfService]++
      }

      let traitePayments = 0
      if (booking.payments && Array.isArray(booking.payments)) {
        booking.payments.forEach((payment) => {
          // Count payment type
          if (payment.method && paymentStats.counts.hasOwnProperty(payment.method)) {
            paymentStats.counts[payment.method]++
            paymentStats.amounts[payment.method] += payment.amount || 0
          }

          if (payment.method === "traite") {
            traitePayments += payment.amount || 0
          }
        })
      }

      const remainingPayment = booking.remainingPayment || 0
      const creditForThisBooking = Math.max(0, remainingPayment - traitePayments)
      totalCredit += creditForThisBooking
    })

    // Fetch Dependencies
    const dependences = await Dependence.find({
      ...dateQuery,
      ...statusQuery,
    })

    const dependenceStats = initializeDependenceStats()
    dependenceStats.count = dependences.length

    dependences.forEach((dep) => {
      const amount = dep.totalAmount || 0
      dependenceStats.totalAmount += amount
      const depStatus = dep.status || "unknown"
      if (dependenceStats.byStatus[depStatus]) {
        dependenceStats.byStatus[depStatus].count++
        dependenceStats.byStatus[depStatus].totalAmount += amount
      }
    })

    // Calculate net profits by payment method
    const { cashNetProfit, checkNetProfit, bankNetProfit } = calculateNetProfits(paymentStats.amounts, dependenceStats)

    // Calculate overall net profit
    const netProfit = totalBookingAmount - dependenceStats.totalAmount

    // Initialize cities stats
    const citiesStats = {}
    for (const user of allUsers) {
      const city = user.city || "Unknown"
      if (!citiesStats[city]) {
        citiesStats[city] = {
          userCount: 0,
          kembyela: { count: 0, totalAmount: 0 },
          omraBookings: {
            count: 0,
            totalAmount: 0,
            totalCredit: 0,
            byType: initializeBookingTypeStats(),
          },
          payments: initializePaymentStats(),
          dependences: initializeDependenceStats(),
          netProfit: 0,
          cashNetProfit: 0,
          checkNetProfit: 0,
          bankNetProfit: 0,
        }
      }
      citiesStats[city].userCount++
    }

    // Process kembyelas by city
    for (const kembyel of kembyelas) {
      if (kembyel.user && kembyel.user.city) {
        const city = kembyel.user.city
        if (citiesStats[city]) {
          citiesStats[city].kembyela.count++
          if (kembyel.payments && Array.isArray(kembyel.payments)) {
            kembyel.payments.forEach((payment) => {
              citiesStats[city].kembyela.totalAmount += payment.amount || 0
            })
          }
        }
      }
    }

    // Process bookings by city
    for (const booking of omraBookings) {
      if (booking.userId && booking.userId.city) {
        const city = booking.userId.city
        if (citiesStats[city]) {
          citiesStats[city].omraBookings.count++
          citiesStats[city].omraBookings.totalAmount += booking.totalPrice || 0

          // Count booking type by city
          if (booking.typeOfService && citiesStats[city].omraBookings.byType.hasOwnProperty(booking.typeOfService)) {
            citiesStats[city].omraBookings.byType[booking.typeOfService]++
          }

          let traitePayments = 0
          if (booking.payments && Array.isArray(booking.payments)) {
            booking.payments.forEach((payment) => {
              // Count payment type by city
              if (payment.method && citiesStats[city].payments.counts.hasOwnProperty(payment.method)) {
                citiesStats[city].payments.counts[payment.method]++
                citiesStats[city].payments.amounts[payment.method] += payment.amount || 0
              }

              if (payment.method === "traite") {
                traitePayments += payment.amount || 0
              }
            })
          }

          const remainingPayment = booking.remainingPayment || 0
          const creditForThisBooking = Math.max(0, remainingPayment - traitePayments)
          citiesStats[city].omraBookings.totalCredit += creditForThisBooking
        }
      }
    }

    // Process dependencies by city
    for (const dependence of dependences) {
      if (dependence.user) {
        const user = allUsers.find((u) => u._id.toString() === dependence.user.toString())
        if (user && citiesStats[user.city || "Unknown"]) {
          const city = user.city || "Unknown"
          const amount = dependence.totalAmount || 0
          citiesStats[city].dependences.totalAmount += amount
          citiesStats[city].dependences.count++
          const depStatus = dependence.status || "unknown"
          if (citiesStats[city].dependences.byStatus[depStatus]) {
            citiesStats[city].dependences.byStatus[depStatus].count++
            citiesStats[city].dependences.byStatus[depStatus].totalAmount += amount
          }
        }
      }
    }

    // Calculate net profits for each city
    Object.keys(citiesStats).forEach((city) => {
      // Calculate overall net profit for each city
      citiesStats[city].netProfit =
        citiesStats[city].omraBookings.totalAmount - citiesStats[city].dependences.totalAmount

      // Calculate net profits by payment method for each city
      const cityNetProfits = calculateNetProfits(citiesStats[city].payments.amounts, citiesStats[city].dependences)
      citiesStats[city].cashNetProfit = cityNetProfits.cashNetProfit
      citiesStats[city].checkNetProfit = cityNetProfits.checkNetProfit
      citiesStats[city].bankNetProfit = cityNetProfits.bankNetProfit
    })

    const stats = {
      overall: {
        totalUsers: allUsers.length,
        kembyela: {
          count: kembyelaCount,
          totalAmount: totalKembyelaAmount,
        },
        omraBookings: {
          count: omraBookingCount,
          totalAmount: totalBookingAmount,
          totalCredit: totalCredit,
          byType: bookingTypeCount,
        },
        payments: paymentStats,
        dependences: dependenceStats,
        netProfit,
        cashNetProfit,
        checkNetProfit,
        bankNetProfit,
      },
      byCity: citiesStats,
      filter: filterType || "all",
      date: date || "all",
      status: status || "all",
      calculatedAt: new Date(),
    }

    res.json({
      success: true,
      data: stats,
    })
  } catch (error) {
    console.error("Error getting all stats:", error)
    res.status(500).json({
      success: false,
      error: "Internal server error",
      message: error.message,
    })
  }
}

// Simple test function to verify the controller is working
const testStats = (req, res) => {
  try {
    const modelNames = Object.keys(mongoose.models)
    res.json({
      success: true,
      message: "Stats controller is working",
      availableModels: modelNames,
      timestamp: new Date(),
    })
  } catch (error) {
    console.error("Error in test stats:", error)
    res.status(500).json({
      success: false,
      error: "Test failed",
      message: error.message,
    })
  }
}

module.exports = {
  getStatsByUser,
  getStatsByUserCity,
  getAllStats,
  getDependencesByUserAndStatus,
  getDependencesByCityAndStatus,
  getAllDependencesByStatus,
  testStats,
}
