//1.Users
db.users.insertMany([
  { name: "John", 
    email: "john@example.com", 
    batch: "B45WE", 
    mentor: "Stathis"
},

  { name: "Alice", 
    email: "alice@example.com", 
    batch: "B45WE", 
    mentor: "Stathis" 
},

  { name: "Bob", 
    email: "bob@example.com", 
    batch: "B46WE", 
    mentor: "Anil" 
},

  { name: "David", 
    email: "david@example.com", 
    batch: "B45WE", 
    mentor: "Anil" 
}
]);

// 2. Codekata
db.codekata.insertMany([
  { name: "John", 
    problems_solved: 120 
},
  { name: "Alice",
    problems_solved: 80 
},
  { name: "Bob", 
    problems_solved: 150 
},
  { name: "David", 
    problems_solved: 60 
}
]);

// 3.Attendance
db.attendance.insertMany([
  { name: "John",  
    date: ISODate("2025-10-16"), 
    status: "Present" 
},
  { name: "Alice", 
    date: ISODate("2025-10-17"), 
    status: "Absent" 
},
  { name: "Bob",  
    date: ISODate("2025-10-20"), 
    status: "Absent" 
},
  { name: "David", 
    date: ISODate("2025-10-25"), 
    status: "Present" 
}
]);

//4. Topics
db.topics.insertMany([
  { topic: "JavaScript Basics", 
    date: ISODate("2020-10-05") 
},
  { topic: "ReactJS", 
    date: ISODate("2020-10-20") 
},
  { topic: "NodeJS", 
    date: ISODate("2020-10-02") 
}
]);

//5. Tasks
db.tasks.insertMany([
  { tasks: "Mini Project", 
    date: ISODate("2020-10-05"),
    name: "John", 
    submitted: true 
},
  { "tasks": "Todo App", 
    "date": ISODate("2025-10-20"), 
    "name": "Alice", 
    "submitted": false },

  { tasks: "Mini Foot ball", 
    date: ISODate("2020-10-04"),
    name: "Bob", 
    submitted: true 
},
  { tasks: "React Model", 
    date: ISODate("2020-10-07"),
    name: "David", 
    submitted: false 
}
]);

//6. Company Drives
db.company_drives.insertMany([
  { company: "Amazon", 
    date: ISODate("2020-10-16"), 
    students: "Alice" 
},
  { company: "Google", 
    date: ISODate("2020-10-25"), 
    students:  "Bob" 
},
  { company: "Microsoft", 
    date: ISODate("2020-11-05"), 
    students: "David" 
}
]);

//7. Mentors
db.mentors.insertMany([
  { 
    name: "Sanjay", 
    mentees: ["John", "Alice", "Bob"] 
  },
  { 
    name: "Karthik", 
    mentees: ["David"] 
  },
  { 
    name: "Priya", 
    mentees: [
      "John", "Alice", "Bob", "David", "Eve", "Frank", "Grace", "Hannah",
      "Ian", "Jack", "Karen", "Leo", "Mona", "Nina", "Oscar", "Paul"
    ] 
  }
]);

// 1.Find all the topics and tasks which are thought in the month of October

/// Find topics in October
db.topics.find({
  date: { $gte: ISODate("2020-10-01"), $lte: ISODate("2020-10-31") }
});

// Find tasks in October
db.tasks.find({
  date: { $gte: ISODate("2020-10-01"), $lte: ISODate("2020-10-31") }
});

// 2. Company drives between 15-Oct-2020 and 31-Oct-2020
db.company_drives.find({
  date: { $gte: ISODate("2020-10-15"), $lte: ISODate("2020-10-31") }
});

// 3. Company drives with students
db.company_drives.aggregate([
  { $lookup: { from: "users", localField: "students", foreignField: "_id", as: "appeared_students" } }
]);

// 4. Find the number of problems solved by the user in codekata
db.codekata.aggregate([
  { $group: { _id: null, total_problems_solved: { $sum: "$problems_solved" } } }
]);

// 5. Mentors with >15 mentees
db.mentors.find({ $where: "this.mentees.length > 15" });

// 6. Users absent & not submitted tasks between 15-Oct-2020 and 31-Oct-2020
db.attendance.aggregate([
  {
    $match: {
      date: { $gte: ISODate("2025-10-15"), $lte: ISODate("2025-10-31") },
      status: "Absent"
    }
  },
  {
    $lookup: {
      from: "tasks",
      localField: "name",
      foreignField: "name",
      as: "tasks"
    }
  },
  {
    $project: {
      _id: 0,
      name: 1,
      absent_date: "$date",
      pending_tasks: {
        $filter: {
          input: "$tasks",
          as: "task",
          cond: {
            $and: [
              { $eq: ["$$task.submitted", false] },
              { $gte: ["$$task.date", ISODate("2025-10-15")] },
              { $lte: ["$$task.date", ISODate("2025-10-31")] }
            ]
          }
        }
      }
    }
  },
  { $match: { "pending_tasks.0": { $exists: true } } }
])



