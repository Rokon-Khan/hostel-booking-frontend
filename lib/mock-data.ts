import type {
  AuditLog,
  Booking,
  Gender,
  Hostel,
  Payment,
  Review,
  Room,
  Seat,
  SeedData,
  User,
} from './types'

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR
const now = Date.now()

const iso = (ms: number) => new Date(ms).toISOString()
const daysAgo = (days: number, hours = 0) => iso(now - days * DAY - hours * HOUR)
const daysFromNow = (days: number, hours = 0) => iso(now + days * DAY + hours * HOUR)
const hoursAgo = (hours: number) => iso(now - hours * HOUR)
const hoursFromNow = (hours: number) => iso(now + hours * HOUR)
const dateOnly = (offsetDays: number) => daysFromNow(offsetDays).slice(0, 10)

const uid = (prefix: string, n: number) => `${prefix}-${n}`

function makeUser(
  id: string,
  name: string,
  email: string,
  role: User['role'],
  overrides: Partial<User> = {},
): User {
  return {
    id,
    name,
    email,
    role,
    status: 'ACTIVE',
    gender: null,
    phone: null,
    university: null,
    avatarUrl: null,
    createdAt: daysAgo(200),
    updatedAt: daysAgo(10),
    ...overrides,
  }
}

interface RoomSeed {
  number: string
  floor: number
  isAc: boolean
  rent: number
  seats: number
}

interface HostelSeed {
  hostel: Omit<Hostel, 'deletedAt'>
  rooms: RoomSeed[]
}

const HOSTEL_SEEDS: HostelSeed[] = [
  {
    hostel: {
      id: 'h-1',
      managerId: 'u-manager-1',
      name: "Green Acre Boys' Hostel",
      description:
        'A quiet, tree-lined boys’ hostel five minutes from the JUST main gate. Rooms are airy with large windows, and the rooftop is a favourite study spot before exams. Generator backup keeps fans and lights running through every load shedding.',
      address: 'House 12, Road 3, Chachra',
      city: 'Jashore',
      area: 'Chachra',
      genderType: 'MALE',
      amenities: ['WiFi', 'Generator Backup', 'Canteen', 'Laundry', 'CCTV', 'Study Room'],
      imageUrl: '/images/hostels/green-acre.jpg',
      isPublished: true,
      createdAt: daysAgo(420),
      updatedAt: daysAgo(30),
    },
    rooms: [
      { number: '101', floor: 1, isAc: false, rent: 350000, seats: 4 },
      { number: '102', floor: 1, isAc: true, rent: 520000, seats: 4 },
      { number: '201', floor: 2, isAc: false, rent: 380000, seats: 6 },
      { number: '202', floor: 2, isAc: true, rent: 550000, seats: 4 },
    ],
  },
  {
    hostel: {
      id: 'h-2',
      managerId: 'u-manager-1',
      name: 'Chachra Nest',
      description:
        'A newly furnished hostel built for first-year students. Simple, spotless rooms, a shared kitchen and a rooftop that catches the evening breeze. Two minutes on foot from the bus stand.',
      address: 'Plot 7, College Road, Chachra',
      city: 'Jashore',
      area: 'Chachra',
      genderType: 'MALE',
      amenities: ['WiFi', 'Canteen', 'Laundry', 'Rooftop', 'Filtered Water'],
      imageUrl: '/images/hostels/chachra-nest.jpg',
      isPublished: true,
      createdAt: daysAgo(230),
      updatedAt: daysAgo(20),
    },
    rooms: [
      { number: '101', floor: 1, isAc: false, rent: 280000, seats: 4 },
      { number: '102', floor: 1, isAc: false, rent: 300000, seats: 4 },
      { number: '201', floor: 2, isAc: true, rent: 430000, seats: 4 },
    ],
  },
  {
    hostel: {
      id: 'h-3',
      managerId: 'u-manager-1',
      name: "Shapla Girls' Home",
      description:
        'A secure girls’ hostel run by a resident warden with CCTV at every entrance. Attached bathrooms, a bright common room and a filtered water station on each floor. Families are welcome to visit before booking.',
      address: 'House 4, Rail Road, near Jashore University',
      city: 'Jashore',
      area: 'Rail Road',
      genderType: 'FEMALE',
      amenities: [
        'WiFi',
        'Generator Backup',
        'CCTV',
        'Attached Bathroom',
        'Study Room',
        'Filtered Water',
      ],
      imageUrl: '/images/hostels/shapla.jpg',
      isPublished: true,
      createdAt: daysAgo(370),
      updatedAt: daysAgo(12),
    },
    rooms: [
      { number: '101', floor: 1, isAc: false, rent: 340000, seats: 4 },
      { number: '102', floor: 1, isAc: true, rent: 480000, seats: 4 },
      { number: '201', floor: 2, isAc: false, rent: 360000, seats: 6 },
      { number: '202', floor: 2, isAc: true, rent: 500000, seats: 4 },
    ],
  },
  {
    hostel: {
      id: 'h-4',
      managerId: 'u-manager-1',
      name: 'Campus View Residence',
      description:
        'Our newest building, opened this year. Wide corridors, brand-new furniture and a dedicated study room on the ground floor. Walking distance to the Rupdia bus stop and the campus shuttle.',
      address: 'Block B, Rupdia Bypass Road',
      city: 'Jashore',
      area: 'Rupdia',
      genderType: 'MALE',
      amenities: ['WiFi', 'Study Room', 'CCTV', 'Parking', 'Rooftop'],
      imageUrl: '/images/hostels/campus-view.jpg',
      isPublished: true,
      createdAt: daysAgo(62),
      updatedAt: daysAgo(4),
    },
    rooms: [
      { number: '101', floor: 1, isAc: false, rent: 320000, seats: 4 },
      { number: '102', floor: 1, isAc: true, rent: 470000, seats: 4 },
    ],
  },
  {
    hostel: {
      id: 'h-5',
      managerId: 'u-manager-1',
      name: "Khulna Scholars' Hall",
      description:
        'A calm, study-focused hostel in Sonadanga for university students. A reading room that stays open late, a prayer space and a canteen serving home-style meals.',
      address: '27, Sonadanga Main Road',
      city: 'Khulna',
      area: 'Sonadanga',
      genderType: 'MALE',
      amenities: ['WiFi', 'Canteen', 'Study Room', 'Generator Backup', 'Filtered Water'],
      imageUrl: '/images/hostels/khulna-scholars.jpg',
      isPublished: true,
      createdAt: daysAgo(310),
      updatedAt: daysAgo(45),
    },
    rooms: [
      { number: '101', floor: 1, isAc: false, rent: 300000, seats: 4 },
      { number: '201', floor: 2, isAc: true, rent: 450000, seats: 4 },
    ],
  },
  {
    hostel: {
      id: 'h-6',
      managerId: 'u-manager-2',
      name: "Aparajita Girls' Hostel",
      description:
        'Right in the middle of Lalmatia — buses, cafés and coaching centres all within walking distance. A female manager lives on site, and every floor has an attached bathroom and filtered water.',
      address: 'House 31, Road 11, Lalmatia',
      city: 'Dhaka',
      area: 'Lalmatia',
      genderType: 'FEMALE',
      amenities: [
        'WiFi',
        'Generator Backup',
        'Laundry',
        'CCTV',
        'Attached Bathroom',
        'Study Room',
      ],
      imageUrl: '/images/hostels/aparajita.jpg',
      isPublished: true,
      createdAt: daysAgo(390),
      updatedAt: daysAgo(18),
    },
    rooms: [
      { number: '101', floor: 1, isAc: false, rent: 550000, seats: 4 },
      { number: '102', floor: 1, isAc: true, rent: 750000, seats: 4 },
      { number: '201', floor: 2, isAc: false, rent: 600000, seats: 4 },
    ],
  },
  {
    hostel: {
      id: 'h-7',
      managerId: 'u-manager-2',
      name: 'Uttara Study Lodge',
      description:
        'Practical and affordable rooms in Uttara Sector 7. A short rickshaw ride to the metro station, with a quiet study floor and a small library corner.',
      address: 'House 9, Road 5, Sector 7, Uttara',
      city: 'Dhaka',
      area: 'Uttara',
      genderType: 'MALE',
      amenities: ['WiFi', 'Study Room', 'CCTV', 'Parking'],
      imageUrl: '/images/hostels/uttara-lodge.jpg',
      isPublished: true,
      createdAt: daysAgo(190),
      updatedAt: daysAgo(22),
    },
    rooms: [
      { number: '101', floor: 2, isAc: false, rent: 500000, seats: 4 },
      { number: '102', floor: 3, isAc: true, rent: 700000, seats: 4 },
    ],
  },
  {
    hostel: {
      id: 'h-8',
      managerId: 'u-manager-2',
      name: 'Dhanmondi Corner Stay',
      description:
        'A calm lane off Dhanmondi Lake, with plenty of morning light and a rooftop garden. Popular with medical and coaching students for its quiet hours policy.',
      address: 'House 58/A, Road 9/A, Dhanmondi',
      city: 'Dhaka',
      area: 'Dhanmondi',
      genderType: 'FEMALE',
      amenities: [
        'WiFi',
        'Generator Backup',
        'Canteen',
        'Laundry',
        'Rooftop',
        'Attached Bathroom',
        'CCTV',
      ],
      imageUrl: '/images/hostels/dhanmondi.jpg',
      isPublished: true,
      createdAt: daysAgo(270),
      updatedAt: daysAgo(7),
    },
    rooms: [
      { number: '201', floor: 2, isAc: false, rent: 580000, seats: 4 },
      { number: '202', floor: 2, isAc: true, rent: 780000, seats: 4 },
    ],
  },
  {
    hostel: {
      id: 'h-9',
      managerId: 'u-manager-2',
      name: 'Mirpur Metro Hostel',
      description:
        'Just opened beside the Mirpur 10 metro station — ideal for students commuting across the city. Six-seat shared rooms keep rent low without cutting corners on security.',
      address: 'Plot 14, Mirpur 10 Circle',
      city: 'Dhaka',
      area: 'Mirpur',
      genderType: 'MALE',
      amenities: ['WiFi', 'CCTV', 'Canteen', 'Filtered Water', 'Study Room'],
      imageUrl: '/images/hostels/mirpur.jpg',
      isPublished: true,
      createdAt: daysAgo(48),
      updatedAt: daysAgo(2),
    },
    rooms: [
      { number: '101', floor: 1, isAc: false, rent: 420000, seats: 6 },
      { number: '102', floor: 1, isAc: true, rent: 620000, seats: 4 },
    ],
  },
  {
    hostel: {
      id: 'h-10',
      managerId: 'u-manager-2',
      name: 'Bashundhara Garden Home',
      description:
        'A quiet girls’ residence with a garden courtyard, opening next month. Rooms are fully furnished with study desks and reading lights. Publish when the first floor is ready.',
      address: 'Road 4, Block C, Bashundhara R/A',
      city: 'Dhaka',
      area: 'Bashundhara',
      genderType: 'FEMALE',
      amenities: ['WiFi', 'Generator Backup', 'CCTV', 'Laundry', 'Study Room', 'Parking'],
      imageUrl: '/images/hostels/bashundhara.jpg',
      isPublished: false,
      createdAt: daysAgo(5),
      updatedAt: daysAgo(1),
    },
    rooms: [{ number: '101', floor: 1, isAc: true, rent: 800000, seats: 4 }],
  },
]

const SEAT_LABELS = ['A', 'B', 'C', 'D', 'E', 'F']

interface BookingSpec {
  key: string
  studentId: string
  seatId: string
  status: Booking['status']
  months: number
  /** Days relative to now when the stay begins. */
  startInDays: number
  /** Days ago the booking was created. */
  createdDaysAgo: number
  approverId?: string
  approvedHoursAgo?: number
  paymentDueInHours?: number
  paidDaysAgo?: number
  completedDaysAgo?: number
  cancelledDaysAgo?: number
  note?: string
  rejectionReason?: string
  cancelReason?: string
}

const OCCUPANTS: Array<[string, string, string, Gender, string]> = [
  ['u-21', 'Mehedi Hasan', 'mehedi@student.thikana.app', 'MALE', 'JUST'],
  ['u-22', 'Ashiqur Rahman', 'ashiqur@student.thikana.app', 'MALE', 'JUST'],
  ['u-23', 'Nafisa Tabassum', 'nafisa@student.thikana.app', 'FEMALE', 'Dhaka College'],
  ['u-24', 'Farzana Yeasmin', 'farzana@student.thikana.app', 'FEMALE', 'Dhaka College'],
  ['u-25', 'Rezwanul Karim', 'rezwan@student.thikana.app', 'MALE', 'JUST'],
  ['u-26', 'Sayma Akter', 'sayma@student.thikana.app', 'FEMALE', 'Jashore University'],
  ['u-27', 'Jubayer Alam', 'jubayer@student.thikana.app', 'MALE', 'JUST'],
  ['u-28', 'Tahmina Rahman', 'tahmina@student.thikana.app', 'FEMALE', 'Dhaka University'],
  ['u-29', 'Shafin Ahmed', 'shafin@student.thikana.app', 'MALE', 'North South University'],
  ['u-30', 'Nayeem Hossain', 'nayeem@student.thikana.app', 'MALE', 'JUST'],
  ['u-31', 'Rifat Jaman', 'rifat@student.thikana.app', 'MALE', 'Khulna University'],
  ['u-32', 'Mahin Islam', 'mahin@student.thikana.app', 'MALE', 'Khulna University'],
  ['u-33', 'Sakib Mahmud', 'sakib.m@student.thikana.app', 'MALE', 'Brac University'],
  ['u-34', 'Tania Sultana', 'tania@student.thikana.app', 'FEMALE', 'Dhaka University'],
  ['u-35', 'Ruma Akter', 'ruma@student.thikana.app', 'FEMALE', 'Jashore University'],
  ['u-36', 'Arman Hossain', 'arman@student.thikana.app', 'MALE', 'Dhaka Polytechnic'],
]

export function createSeedData(): SeedData {
  /* ------------------------------- users ------------------------------- */
  const users: User[] = [
    makeUser('u-admin', 'Nusrat Jahan', 'admin@thikana.app', 'ADMIN', {
      gender: 'FEMALE',
      phone: '+880 1711 000 100',
      createdAt: daysAgo(500),
    }),
    makeUser('u-manager-1', 'Rashed Khan', 'manager@thikana.app', 'MANAGER', {
      gender: 'MALE',
      phone: '+880 1711 000 200',
      createdAt: daysAgo(430),
    }),
    makeUser('u-manager-2', 'Farhana Akter', 'farhana@thikana.app', 'MANAGER', {
      gender: 'FEMALE',
      phone: '+880 1711 000 300',
      createdAt: daysAgo(390),
    }),
    makeUser('u-manager-3', 'Sabbir Hossain', 'sabbir.m@thikana.app', 'MANAGER', {
      gender: 'MALE',
      status: 'BLOCKED',
      phone: '+880 1711 000 400',
      createdAt: daysAgo(160),
    }),
    makeUser('u-student-1', 'Tanvir Ahmed', 'student@thikana.app', 'STUDENT', {
      gender: 'MALE',
      phone: '+880 1812 345 678',
      university: 'Jashore University of Science & Technology',
      createdAt: daysAgo(330),
    }),
    makeUser('u-student-2', 'Sadia Islam', 'sadia@student.thikana.app', 'STUDENT', {
      gender: 'FEMALE',
      phone: '+880 1812 345 101',
      university: 'Jashore University of Science & Technology',
      createdAt: daysAgo(410),
    }),
    makeUser('u-student-3', 'Rafiul Hasan', 'rafiul@student.thikana.app', 'STUDENT', {
      gender: 'MALE',
      phone: '+880 1812 345 102',
      university: 'Jashore University of Science & Technology',
      createdAt: daysAgo(390),
    }),
    makeUser('u-student-4', 'Mim Akter', 'mim@student.thikana.app', 'STUDENT', {
      gender: 'FEMALE',
      phone: '+880 1812 345 103',
      university: 'Dhaka University',
      createdAt: daysAgo(440),
    }),
    makeUser('u-student-5', 'Arif Chowdhury', 'arif@student.thikana.app', 'STUDENT', {
      gender: 'MALE',
      status: 'BLOCKED',
      phone: '+880 1812 345 104',
      university: 'JUST',
      createdAt: daysAgo(120),
    }),
    makeUser('u-student-6', 'Jannatul Ferdous', 'jannatul@student.thikana.app', 'STUDENT', {
      gender: 'FEMALE',
      phone: '+880 1812 345 105',
      university: 'Jashore University of Science & Technology',
      createdAt: daysAgo(300),
    }),
    makeUser('u-student-7', 'Sajid Karim', 'sajid@student.thikana.app', 'STUDENT', {
      gender: 'MALE',
      phone: '+880 1812 345 106',
      university: 'Jashore University of Science & Technology',
      createdAt: daysAgo(370),
    }),
    makeUser('u-student-8', 'Nabila Rahman', 'nabila@student.thikana.app', 'STUDENT', {
      gender: 'FEMALE',
      phone: '+880 1812 345 107',
      university: 'Dhaka University',
      createdAt: daysAgo(380),
    }),
    makeUser('u-student-9', 'Imran Kabir', 'imran@student.thikana.app', 'STUDENT', {
      gender: 'MALE',
      phone: '+880 1812 345 108',
      university: 'Khulna University',
      createdAt: daysAgo(350),
    }),
    makeUser('u-student-10', 'Sumaiya Akter', 'sumaiya@student.thikana.app', 'STUDENT', {
      gender: 'FEMALE',
      phone: '+880 1812 345 109',
      university: 'Dhaka University',
      createdAt: daysAgo(460),
    }),
    makeUser('u-student-11', 'Fahim Shahriar', 'fahim@student.thikana.app', 'STUDENT', {
      gender: 'MALE',
      phone: '+880 1812 345 110',
      university: 'JUST',
      createdAt: daysAgo(90),
    }),
    makeUser('u-student-12', 'Rukaiya Binte', 'rukaiya@student.thikana.app', 'STUDENT', {
      gender: 'FEMALE',
      phone: '+880 1812 345 111',
      university: 'Dhaka Medical College',
      createdAt: daysAgo(420),
    }),
    makeUser('u-student-13', 'Tarek Monowar', 'tarek@student.thikana.app', 'STUDENT', {
      gender: 'MALE',
      phone: '+880 1812 345 112',
      university: 'JUST',
      createdAt: daysAgo(400),
    }),
    makeUser('u-student-14', 'Mitu Rani', 'mitu@student.thikana.app', 'STUDENT', {
      gender: 'FEMALE',
      phone: '+880 1812 345 113',
      university: 'Dhaka University',
      createdAt: daysAgo(350),
    }),
    makeUser('u-student-15', 'Sabbir Ahmed', 'sabbir@student.thikana.app', 'STUDENT', {
      gender: 'MALE',
      phone: '+880 1812 345 114',
      university: 'JUST',
      createdAt: daysAgo(40),
    }),
    makeUser('u-student-16', 'Lamia Sultana', 'lamia@student.thikana.app', 'STUDENT', {
      gender: 'FEMALE',
      phone: '+880 1812 345 115',
      university: 'Jashore University',
      createdAt: daysAgo(70),
    }),
    makeUser('u-student-17', 'Hasibul Islam', 'hasibul@student.thikana.app', 'STUDENT', {
      gender: 'MALE',
      phone: '+880 1812 345 116',
      university: 'JUST',
      createdAt: daysAgo(25),
    }),
    makeUser('u-student-18', 'Tasnim Jahan', 'tasnim@student.thikana.app', 'STUDENT', {
      gender: 'FEMALE',
      phone: '+880 1812 345 117',
      university: 'East West University',
      createdAt: daysAgo(65),
    }),
    makeUser('u-student-19', 'Ayesha Siddika', 'ayesha@student.thikana.app', 'STUDENT', {
      gender: 'FEMALE',
      phone: '+880 1812 345 118',
      university: 'Dhaka College',
      createdAt: daysAgo(55),
    }),
    makeUser('u-student-20', 'Rohan Kabir', 'rohan@student.thikana.app', 'STUDENT', {
      gender: 'MALE',
      phone: '+880 1812 345 119',
      university: 'North South University',
      createdAt: daysAgo(35),
    }),
    ...OCCUPANTS.map(([id, name, email, gender, university], index) =>
      makeUser(id.replace('u-', 'u-student-'), name, email, 'STUDENT', {
        gender,
        university,
        createdAt: daysAgo(120 + index * 17),
        phone: `+880 1812 346 ${String(120 + index).padStart(3, '0')}`,
      }),
    ),
  ]

  /* ------------------------- hostels, rooms, seats ------------------------- */
  const hostels: Hostel[] = []
  const rooms: Room[] = []
  const seats: Seat[] = []

  for (const seed of HOSTEL_SEEDS) {
    hostels.push({ ...seed.hostel, deletedAt: null })
    for (const roomSeed of seed.rooms) {
      const roomId = `${seed.hostel.id}-r-${roomSeed.number}`
      rooms.push({
        id: roomId,
        hostelId: seed.hostel.id,
        roomNumber: roomSeed.number,
        floor: roomSeed.floor,
        isAc: roomSeed.isAc,
        monthlyRent: roomSeed.rent,
        deletedAt: null,
        createdAt: seed.hostel.createdAt,
        updatedAt: seed.hostel.updatedAt,
      })
      for (let i = 0; i < roomSeed.seats; i++) {
        const label = SEAT_LABELS[i]
        seats.push({
          id: `${roomId}-${label}`,
          roomId,
          label,
          isActive: true,
          createdAt: seed.hostel.createdAt,
        })
      }
    }
  }

  const roomById = new Map(rooms.map((room) => [room.id, room]))
  const seatById = new Map(seats.map((seat) => [seat.id, seat]))
  const hostelById = new Map(hostels.map((hostel) => [hostel.id, hostel]))

  const seatIdFor = (hostelId: string, roomNumber: string, label: string) =>
    `${hostelId}-r-${roomNumber}-${label}`

  function rentForSeat(seatId: string) {
    const seat = seatById.get(seatId)
    if (!seat) throw new Error(`Unknown seat in seed: ${seatId}`)
    const room = roomById.get(seat.roomId)
    if (!room) throw new Error(`Unknown room in seed: ${seat.roomId}`)
    return { rent: room.monthlyRent, managerId: hostelById.get(room.hostelId)!.managerId }
  }

  /* ------------------------------- bookings ------------------------------- */
  const bookings: Booking[] = []
  const payments: Payment[] = []

  function addBooking(spec: BookingSpec): Booking {
    const { rent, managerId } = rentForSeat(spec.seatId)
    const createdMs = now - spec.createdDaysAgo * DAY
    const startDate = dateOnly(spec.startInDays)

    const approvedAt =
      spec.status === 'PENDING' || spec.status === 'REJECTED' || spec.status === 'CANCELLED' && !spec.approvedHoursAgo
        ? null
        : spec.approvedHoursAgo != null
          ? iso(now - spec.approvedHoursAgo * HOUR)
          : iso(createdMs + 3 * HOUR)
    const paymentDueAt = approvedAt
      ? spec.paymentDueInHours != null
        ? iso(now + spec.paymentDueInHours * HOUR)
        : iso(new Date(approvedAt).getTime() + 48 * HOUR)
      : null
    const paidAt = spec.paidDaysAgo != null ? iso(now - spec.paidDaysAgo * DAY) : null
    const completedAt = spec.completedDaysAgo != null ? iso(now - spec.completedDaysAgo * DAY) : null
    const cancelledAt =
      spec.status === 'CANCELLED'
        ? spec.cancelledDaysAgo != null
          ? iso(now - spec.cancelledDaysAgo * DAY)
          : hoursAgo(4)
        : null

    const booking: Booking = {
      id: `b-${spec.key}`,
      studentId: spec.studentId,
      seatId: spec.seatId,
      status: spec.status,
      startDate,
      months: spec.months,
      monthlyRent: rent,
      totalAmount: rent * spec.months,
      note: spec.note ?? null,
      rejectionReason: spec.rejectionReason ?? null,
      cancelReason: spec.cancelReason ?? null,
      approvedById: approvedAt ? (spec.approverId ?? managerId) : null,
      approvedAt,
      paymentDueAt,
      paidAt,
      completedAt,
      cancelledAt,
      createdAt: iso(createdMs),
      updatedAt: completedAt ?? cancelledAt ?? paidAt ?? approvedAt ?? iso(createdMs),
    }
    bookings.push(booking)

    if (paidAt) {
      const refunded = spec.status === 'CANCELLED'
      payments.push({
        id: `p-${spec.key}`,
        bookingId: booking.id,
        amount: booking.totalAmount,
        currency: 'bdt',
        status: refunded ? 'REFUNDED' : 'SUCCEEDED',
        stripeSessionId: `cs_test_${spec.key}`,
        stripePaymentIntentId: `pi_test_${spec.key}`,
        paidAt,
        refundedAt: refunded ? cancelledAt : null,
        createdAt: iso(new Date(paidAt).getTime() - 20 * 60 * 1000),
        updatedAt: cancelledAt ?? paidAt,
      })
    }
    return booking
  }

  /* Demo student: Tanvir Ahmed (u-student-1) */
  addBooking({
    key: 'tanvir-approved',
    studentId: 'u-student-1',
    seatId: seatIdFor('h-4', '102', 'A'),
    status: 'APPROVED',
    months: 6,
    startInDays: 4,
    createdDaysAgo: 2,
    approvedHoursAgo: 6,
    paymentDueInHours: 30,
    note: 'Moving in before the semester starts. I will bring my own desk lamp.',
  })
  addBooking({
    key: 'tanvir-completed',
    studentId: 'u-student-1',
    seatId: seatIdFor('h-2', '101', 'B'),
    status: 'COMPLETED',
    months: 6,
    startInDays: -300,
    createdDaysAgo: 305,
    paidDaysAgo: 302,
    completedDaysAgo: 120,
    note: 'First year stay.',
  })
  addBooking({
    key: 'tanvir-rejected',
    studentId: 'u-student-1',
    seatId: seatIdFor('h-1', '102', 'A'),
    status: 'REJECTED',
    months: 6,
    startInDays: 10,
    createdDaysAgo: 64,
    approvedHoursAgo: 60 * 24 * 63,
    rejectionReason:
      'This AC seat is reserved for a returning student. Please apply to an open seat in room 201.',
  })
  addBooking({
    key: 'tanvir-cancelled',
    studentId: 'u-student-1',
    seatId: seatIdFor('h-2', '102', 'A'),
    status: 'CANCELLED',
    months: 3,
    startInDays: -140,
    createdDaysAgo: 155,
    approvedHoursAgo: 60 * 24 * 154,
    cancelledDaysAgo: 152,
    cancelReason: 'Found a room closer to campus.',
  })
  payments.push({
    id: 'p-tanvir-expired',
    bookingId: 'b-tanvir-cancelled',
    amount: 3 * 300000,
    currency: 'bdt',
    status: 'EXPIRED',
    stripeSessionId: 'cs_test_tanvir_expired',
    stripePaymentIntentId: null,
    paidAt: null,
    refundedAt: null,
    createdAt: hoursAgo(30),
    updatedAt: hoursAgo(6),
  })
  payments.push({
    id: 'p-tanvir-expired-2',
    bookingId: 'b-tanvir-approved',
    amount: 6 * 470000,
    currency: 'bdt',
    status: 'EXPIRED',
    stripeSessionId: 'cs_test_tanvir_retry',
    stripePaymentIntentId: null,
    paidAt: null,
    refundedAt: null,
    createdAt: hoursAgo(5),
    updatedAt: hoursAgo(1),
  })

  /* Green Acre Boys' Hostel — h-1 */
  addBooking({
    key: 'h1-rafiul',
    studentId: 'u-student-3',
    seatId: seatIdFor('h-1', '101', 'A'),
    status: 'PAID',
    months: 12,
    startInDays: -40,
    createdDaysAgo: 45,
    paidDaysAgo: 41,
  })
  addBooking({
    key: 'h1-sajid',
    studentId: 'u-student-7',
    seatId: seatIdFor('h-1', '101', 'C'),
    status: 'PAID',
    months: 6,
    startInDays: -20,
    createdDaysAgo: 24,
    paidDaysAgo: 21,
  })
  addBooking({
    key: 'h1-imran',
    studentId: 'u-student-9',
    seatId: seatIdFor('h-1', '102', 'B'),
    status: 'PAID',
    months: 12,
    startInDays: -75,
    createdDaysAgo: 80,
    paidDaysAgo: 76,
  })
  addBooking({
    key: 'h1-fahim',
    studentId: 'u-student-11',
    seatId: seatIdFor('h-1', '201', 'B'),
    status: 'PAID',
    months: 6,
    startInDays: -10,
    createdDaysAgo: 13,
    paidDaysAgo: 11,
  })
  addBooking({
    key: 'h1-tarek',
    studentId: 'u-student-13',
    seatId: seatIdFor('h-1', '201', 'D'),
    status: 'PAID',
    months: 12,
    startInDays: -100,
    createdDaysAgo: 104,
    paidDaysAgo: 101,
  })
  addBooking({
    key: 'h1-mehedi',
    studentId: 'u-student-21',
    seatId: seatIdFor('h-1', '202', 'A'),
    status: 'PAID',
    months: 12,
    startInDays: -55,
    createdDaysAgo: 60,
    paidDaysAgo: 56,
  })
  addBooking({
    key: 'h1-ashiqur',
    studentId: 'u-student-22',
    seatId: seatIdFor('h-1', '202', 'C'),
    status: 'PAID',
    months: 6,
    startInDays: -30,
    createdDaysAgo: 34,
    paidDaysAgo: 31,
  })
  addBooking({
    key: 'h1-hasibul',
    studentId: 'u-student-17',
    seatId: seatIdFor('h-1', '101', 'B'),
    status: 'PENDING',
    months: 6,
    startInDays: 4,
    createdDaysAgo: 0,
    note: 'I have a morning lab every day, so a bed near the window would help.',
  })
  addBooking({
    key: 'h1-rafiul-completed',
    studentId: 'u-student-3',
    seatId: seatIdFor('h-1', '202', 'B'),
    status: 'COMPLETED',
    months: 6,
    startInDays: -340,
    createdDaysAgo: 345,
    paidDaysAgo: 342,
    completedDaysAgo: 160,
  })

  /* Chachra Nest — h-2 */
  addBooking({
    key: 'h2-jubayer',
    studentId: 'u-student-27',
    seatId: seatIdFor('h-2', '201', 'A'),
    status: 'PAID',
    months: 6,
    startInDays: -15,
    createdDaysAgo: 19,
    paidDaysAgo: 16,
  })
  addBooking({
    key: 'h2-nayeem',
    studentId: 'u-student-30',
    seatId: seatIdFor('h-2', '101', 'C'),
    status: 'PAID',
    months: 6,
    startInDays: -50,
    createdDaysAgo: 54,
    paidDaysAgo: 51,
  })
  addBooking({
    key: 'h2-sabbir',
    studentId: 'u-student-15',
    seatId: seatIdFor('h-2', '101', 'A'),
    status: 'PENDING',
    months: 6,
    startInDays: 6,
    createdDaysAgo: 1,
    note: 'Applying with my cousin — we would like seats in the same room if possible.',
  })
  addBooking({
    key: 'h2-arif-rejected',
    studentId: 'u-student-5',
    seatId: seatIdFor('h-2', '102', 'C'),
    status: 'REJECTED',
    months: 3,
    startInDays: 2,
    createdDaysAgo: 4,
    approvedHoursAgo: 50,
    rejectionReason: 'Incomplete student ID. Re-apply with a valid university document.',
  })

  /* Shapla Girls' Home — h-3 */
  addBooking({
    key: 'h3-sadia',
    studentId: 'u-student-2',
    seatId: seatIdFor('h-3', '101', 'A'),
    status: 'PAID',
    months: 12,
    startInDays: -90,
    createdDaysAgo: 95,
    paidDaysAgo: 91,
  })
  addBooking({
    key: 'h3-mim',
    studentId: 'u-student-4',
    seatId: seatIdFor('h-3', '101', 'B'),
    status: 'PAID',
    months: 6,
    startInDays: -35,
    createdDaysAgo: 40,
    paidDaysAgo: 36,
  })
  addBooking({
    key: 'h3-jannatul',
    studentId: 'u-student-6',
    seatId: seatIdFor('h-3', '102', 'A'),
    status: 'PAID',
    months: 12,
    startInDays: -60,
    createdDaysAgo: 65,
    paidDaysAgo: 61,
  })
  addBooking({
    key: 'h3-sayma',
    studentId: 'u-student-26',
    seatId: seatIdFor('h-3', '201', 'B'),
    status: 'PAID',
    months: 6,
    startInDays: -25,
    createdDaysAgo: 29,
    paidDaysAgo: 26,
  })
  addBooking({
    key: 'h3-sadia-completed',
    studentId: 'u-student-2',
    seatId: seatIdFor('h-3', '202', 'A'),
    status: 'COMPLETED',
    months: 6,
    startInDays: -400,
    createdDaysAgo: 405,
    paidDaysAgo: 402,
    completedDaysAgo: 220,
  })
  addBooking({
    key: 'h3-lamia',
    studentId: 'u-student-16',
    seatId: seatIdFor('h-3', '101', 'C'),
    status: 'PENDING',
    months: 6,
    startInDays: 8,
    createdDaysAgo: 0,
    note: 'My older sister stayed here in 2024. I would love a lower-floor seat.',
  })

  /* Campus View Residence — h-4 */
  addBooking({
    key: 'h4-rezwan',
    studentId: 'u-student-25',
    seatId: seatIdFor('h-4', '101', 'B'),
    status: 'PAID',
    months: 12,
    startInDays: -12,
    createdDaysAgo: 16,
    paidDaysAgo: 13,
  })

  /* Khulna Scholars' Hall — h-5 */
  addBooking({
    key: 'h5-rifat',
    studentId: 'u-student-31',
    seatId: seatIdFor('h-5', '101', 'B'),
    status: 'PAID',
    months: 6,
    startInDays: -50,
    createdDaysAgo: 55,
    paidDaysAgo: 51,
  })
  addBooking({
    key: 'h5-mahin',
    studentId: 'u-student-32',
    seatId: seatIdFor('h-5', '201', 'A'),
    status: 'PAID',
    months: 12,
    startInDays: -70,
    createdDaysAgo: 75,
    paidDaysAgo: 71,
  })
  addBooking({
    key: 'h5-imran-completed',
    studentId: 'u-student-9',
    seatId: seatIdFor('h-5', '101', 'A'),
    status: 'COMPLETED',
    months: 6,
    startInDays: -300,
    createdDaysAgo: 306,
    paidDaysAgo: 302,
    completedDaysAgo: 120,
  })

  /* Aparajita Girls' Hostel — h-6 */
  addBooking({
    key: 'h6-nabila',
    studentId: 'u-student-8',
    seatId: seatIdFor('h-6', '101', 'A'),
    status: 'PAID',
    months: 12,
    startInDays: -80,
    createdDaysAgo: 85,
    paidDaysAgo: 81,
  })
  addBooking({
    key: 'h6-sumaiya',
    studentId: 'u-student-10',
    seatId: seatIdFor('h-6', '101', 'B'),
    status: 'PAID',
    months: 6,
    startInDays: -45,
    createdDaysAgo: 50,
    paidDaysAgo: 46,
  })
  addBooking({
    key: 'h6-nafisa',
    studentId: 'u-student-23',
    seatId: seatIdFor('h-6', '101', 'C'),
    status: 'PAID',
    months: 6,
    startInDays: -18,
    createdDaysAgo: 23,
    paidDaysAgo: 19,
  })
  addBooking({
    key: 'h6-farzana',
    studentId: 'u-student-24',
    seatId: seatIdFor('h-6', '102', 'B'),
    status: 'PAID',
    months: 12,
    startInDays: -65,
    createdDaysAgo: 70,
    paidDaysAgo: 66,
  })
  addBooking({
    key: 'h6-ayesha',
    studentId: 'u-student-19',
    seatId: seatIdFor('h-6', '102', 'A'),
    status: 'PENDING',
    months: 12,
    startInDays: 12,
    createdDaysAgo: 1,
    note: 'I am starting at Dhaka College next month and need an AC room.',
  })
  addBooking({
    key: 'h6-mim-completed',
    studentId: 'u-student-4',
    seatId: seatIdFor('h-6', '201', 'A'),
    status: 'COMPLETED',
    months: 6,
    startInDays: -420,
    createdDaysAgo: 426,
    paidDaysAgo: 422,
    completedDaysAgo: 240,
  })

  /* Uttara Study Lodge — h-7 */
  addBooking({
    key: 'h7-sakib',
    studentId: 'u-student-33',
    seatId: seatIdFor('h-7', '102', 'A'),
    status: 'PAID',
    months: 12,
    startInDays: -110,
    createdDaysAgo: 115,
    paidDaysAgo: 111,
  })
  addBooking({
    key: 'h7-shafin-refund',
    studentId: 'u-student-29',
    seatId: seatIdFor('h-7', '101', 'B'),
    status: 'CANCELLED',
    months: 3,
    startInDays: 1,
    createdDaysAgo: 16,
    approvedHoursAgo: 60 * 24 * 15,
    paidDaysAgo: 14,
    cancelledDaysAgo: 8,
    cancelReason: 'Refund issued by admin — student withdrew before move-in.',
  })
  addBooking({
    key: 'h7-rohan',
    studentId: 'u-student-20',
    seatId: seatIdFor('h-7', '101', 'A'),
    status: 'PENDING',
    months: 6,
    startInDays: 3,
    createdDaysAgo: 1,
    note: 'Interning in Uttara from next week.',
  })
  addBooking({
    key: 'h7-sajid-completed',
    studentId: 'u-student-7',
    seatId: seatIdFor('h-7', '101', 'C'),
    status: 'COMPLETED',
    months: 6,
    startInDays: -350,
    createdDaysAgo: 356,
    paidDaysAgo: 352,
    completedDaysAgo: 160,
  })
  addBooking({
    key: 'h7-tarek-completed',
    studentId: 'u-student-13',
    seatId: seatIdFor('h-7', '101', 'D'),
    status: 'COMPLETED',
    months: 6,
    startInDays: -380,
    createdDaysAgo: 386,
    paidDaysAgo: 382,
    completedDaysAgo: 190,
  })

  /* Dhanmondi Corner Stay — h-8 */
  addBooking({
    key: 'h8-rukaiya',
    studentId: 'u-student-12',
    seatId: seatIdFor('h-8', '201', 'A'),
    status: 'PAID',
    months: 12,
    startInDays: -28,
    createdDaysAgo: 33,
    paidDaysAgo: 29,
  })
  addBooking({
    key: 'h8-mitu',
    studentId: 'u-student-14',
    seatId: seatIdFor('h-8', '201', 'B'),
    status: 'PAID',
    months: 6,
    startInDays: -14,
    createdDaysAgo: 18,
    paidDaysAgo: 15,
  })
  addBooking({
    key: 'h8-tahmina',
    studentId: 'u-student-28',
    seatId: seatIdFor('h-8', '201', 'C'),
    status: 'PAID',
    months: 12,
    startInDays: -95,
    createdDaysAgo: 100,
    paidDaysAgo: 96,
  })
  addBooking({
    key: 'h8-tania',
    studentId: 'u-student-34',
    seatId: seatIdFor('h-8', '201', 'D'),
    status: 'PAID',
    months: 6,
    startInDays: -8,
    createdDaysAgo: 12,
    paidDaysAgo: 9,
  })
  addBooking({
    key: 'h8-rukaiya-completed',
    studentId: 'u-student-12',
    seatId: seatIdFor('h-8', '202', 'A'),
    status: 'COMPLETED',
    months: 6,
    startInDays: -400,
    createdDaysAgo: 406,
    paidDaysAgo: 402,
    completedDaysAgo: 230,
  })
  addBooking({
    key: 'h8-mitu-completed',
    studentId: 'u-student-14',
    seatId: seatIdFor('h-8', '202', 'B'),
    status: 'COMPLETED',
    months: 6,
    startInDays: -360,
    createdDaysAgo: 366,
    paidDaysAgo: 362,
    completedDaysAgo: 175,
  })

  /* Mirpur Metro Hostel — h-9 */
  addBooking({
    key: 'h9-arman',
    studentId: 'u-student-36',
    seatId: seatIdFor('h-9', '101', 'C'),
    status: 'PAID',
    months: 6,
    startInDays: -6,
    createdDaysAgo: 10,
    paidDaysAgo: 7,
  })

  /* ------------------------------- payments ------------------------------- */
  // Older payments so revenue charts have history.
  const historySeries: Array<[number, number, string]> = [
    [170, 2100000, 'h7-sakib'],
    [140, 1800000, 'h5-rifat'],
    [95, 3600000, 'h5-mahin'],
    [80, 6600000, 'h6-nabila'],
    [55, 4080000, 'h3-sadia'],
  ]
  historySeries.forEach(([days, amount, key], index) => {
    const booking = bookings.find((item) => item.id === `b-${key}`)
    if (!booking) return
    const paidAt = daysAgo(days)
    payments.push({
      id: `p-history-${index + 1}`,
      bookingId: booking.id,
      amount,
      currency: 'bdt',
      status: 'SUCCEEDED',
      stripeSessionId: `cs_test_history_${index + 1}`,
      stripePaymentIntentId: `pi_test_history_${index + 1}`,
      paidAt,
      refundedAt: null,
      createdAt: iso(new Date(paidAt).getTime() - 15 * 60 * 1000),
      updatedAt: paidAt,
    })
  })

  /* -------------------------------- reviews ------------------------------- */
  const reviewSeeds: Array<[string, string, number, string, number]> = [
    [
      'u-student-3',
      'h-1',
      5,
      'Generator kicks in within seconds — never lost a study night during load shedding. The caretaker is strict about quiet hours, which I actually appreciate.',
      18,
    ],
    [
      'u-student-9',
      'h-1',
      4,
      'Clean rooms and the canteen food is genuinely good. Water pressure on the second floor could be better.',
      42,
    ],
    [
      'u-student-13',
      'h-1',
      4,
      'Good value for the rent. Walking distance to the campus gate and the bus stand.',
      70,
    ],
    [
      'u-student-21',
      'h-1',
      5,
      'AC rooms stay cool even in May. The study room downstairs stays open till midnight.',
      25,
    ],
    [
      'u-student-11',
      'h-1',
      4,
      'Solid place. WiFi got much better after they installed the new router last month.',
      6,
    ],
    [
      'u-student-1',
      'h-2',
      4,
      'Lived here for six months. Rooms are basic but very clean, and the rooftop is a great place to unwind after class.',
      120,
    ],
    [
      'u-student-27',
      'h-2',
      5,
      'Newly furnished and the manager replies fast. Best seat in Jashore at this price.',
      9,
    ],
    [
      'u-student-2',
      'h-3',
      5,
      'Felt safe from day one — CCTV at every entrance and a resident warden. The attached bathroom is a big plus.',
      60,
    ],
    [
      'u-student-4',
      'h-3',
      4,
      'Bright rooms with a lovely balcony. Kitchen access is handy if you want to cook your own meals.',
      30,
    ],
    [
      'u-student-6',
      'h-3',
      5,
      'The AC room is worth every taka. Inverter backup kept the fans running all summer.',
      50,
    ],
    [
      'u-student-26',
      'h-3',
      5,
      'Quiet, clean and only ten minutes from campus. Would recommend to any first-year student.',
      20,
    ],
    [
      'u-student-9',
      'h-5',
      5,
      'Stayed a full semester here. The study room and prayer space were thoughtfully kept up.',
      110,
    ],
    [
      'u-student-31',
      'h-5',
      4,
      'Rooms are spacious and the rent is fair. Parking fills up fast in the evenings.',
      40,
    ],
    [
      'u-student-8',
      'h-6',
      5,
      'The location in Lalmatia is unbeatable — buses everywhere. Laundry service is reliable.',
      55,
    ],
    [
      'u-student-10',
      'h-6',
      4,
      'Rooms are a bit compact but spotless, and the canteen serves proper home-style meals.',
      45,
    ],
    [
      'u-student-4',
      'h-6',
      5,
      "Best hostel I've stayed in around Dhaka. The study room is quiet and well lit.",
      220,
    ],
    [
      'u-student-23',
      'h-6',
      5,
      'Manager is responsive and everything works. Great security for female students.',
      15,
    ],
    [
      'u-student-7',
      'h-7',
      4,
      'Affordable for Uttara. The upper floors have noticeably better airflow.',
      150,
    ],
    [
      'u-student-13',
      'h-7',
      4,
      'Clean, practical and close to the airport road buses.',
      180,
    ],
    [
      'u-student-12',
      'h-8',
      5,
      'A calm lane in Dhanmondi with cafés nearby. Rooms get plenty of morning light.',
      120,
    ],
    [
      'u-student-14',
      'h-8',
      4,
      'Good AC rooms and a lovely rooftop. The lift is out of service occasionally.',
      90,
    ],
    [
      'u-student-10',
      'h-8',
      5,
      'Lived here during my Dhanmondi semester — would book again in a heartbeat.',
      230,
    ],
    [
      'u-student-28',
      'h-8',
      5,
      'Attached bathroom is spacious and there is filtered water on every floor.',
      35,
    ],
  ]

  const reviews: Review[] = reviewSeeds.map(([studentId, hostelId, rating, comment, days], index) => ({
    id: `rv-${index + 1}`,
    studentId,
    hostelId,
    rating,
    comment,
    createdAt: daysAgo(days),
    updatedAt: daysAgo(days),
  }))

  /* ------------------------------- audit logs ------------------------------ */
  const auditLogs: AuditLog[] = [
    {
      id: 'al-1',
      actorId: 'u-admin',
      action: 'REFUND_ISSUED',
      targetType: 'Payment',
      targetId: 'p-h7-shafin-refund',
      metadata: { student: 'Shafin Ahmed', amount: 900000, bookingId: 'b-h7-shafin-refund' },
      createdAt: daysAgo(8),
    },
    {
      id: 'al-2',
      actorId: 'u-admin',
      action: 'BOOKING_CANCELLED',
      targetType: 'Booking',
      targetId: 'b-h7-shafin-refund',
      metadata: { reason: 'Refund issued by admin', hostel: 'Uttara Study Lodge' },
      createdAt: daysAgo(8),
    },
    {
      id: 'al-3',
      actorId: 'u-admin',
      action: 'USER_BLOCKED',
      targetType: 'User',
      targetId: 'u-student-5',
      metadata: { name: 'Arif Chowdhury', reason: 'Repeated applications with invalid student ID' },
      createdAt: daysAgo(9),
    },
    {
      id: 'al-4',
      actorId: 'u-admin',
      action: 'USER_BLOCKED',
      targetType: 'User',
      targetId: 'u-manager-3',
      metadata: { name: 'Sabbir Hossain', reason: 'Inactive manager account' },
      createdAt: daysAgo(3),
    },
    {
      id: 'al-5',
      actorId: 'u-admin',
      action: 'ROLE_CHANGED',
      targetType: 'User',
      targetId: 'u-manager-3',
      metadata: { name: 'Sabbir Hossain', from: 'STUDENT', to: 'MANAGER' },
      createdAt: daysAgo(21),
    },
    {
      id: 'al-6',
      actorId: 'u-admin',
      action: 'HOSTEL_PUBLISHED',
      targetType: 'Hostel',
      targetId: 'h-9',
      metadata: { name: 'Mirpur Metro Hostel', manager: 'Farhana Akter' },
      createdAt: daysAgo(43),
    },
    {
      id: 'al-7',
      actorId: 'u-admin',
      action: 'ROLE_CHANGED',
      targetType: 'User',
      targetId: 'u-manager-2',
      metadata: { name: 'Farhana Akter', from: 'STUDENT', to: 'MANAGER' },
      createdAt: daysAgo(130),
    },
    {
      id: 'al-8',
      actorId: 'u-admin',
      action: 'HOSTEL_PUBLISHED',
      targetType: 'Hostel',
      targetId: 'h-8',
      metadata: { name: 'Dhanmondi Corner Stay', manager: 'Farhana Akter' },
      createdAt: daysAgo(75),
    },
  ]

  return {
    users,
    hostels,
    rooms,
    seats,
    bookings,
    payments,
    reviews,
    auditLogs,
  }
}

/** Session ids used by the mock login screen. */
export const demoAccounts = {
  student: 'u-student-1',
  manager: 'u-manager-1',
  admin: 'u-admin',
} as const

export const uidHelper = uid
