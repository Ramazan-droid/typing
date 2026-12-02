export type Language = "C++" | "Python" | "JavaScript";
export const LANGUAGES: Language[] = ["C++", "Python", "JavaScript"];

export type Snippet = { id: string; language: Language; title: string; code: string };

// Each snippet is stored raw (String.raw) so backslashes are typed exactly as shown.
// Avoid backticks and ${ } inside snippets. To add more, append another object below.
const clean = (s: string) => s.replace(/^\n|\s+$/g, "");

export const SNIPPETS: Snippet[] = [
  {
    id: "cpp-fib",
    language: "C++",
    title: "Memoized Fibonacci",
    code: clean(String.raw`
#include <iostream>
#include <vector>

// Returns the n-th Fibonacci number
long long fib(int n, std::vector<long long>& memo) {
    if (n <= 1) return n;  // base case
    if (memo[n] != -1) return memo[n];
    memo[n] = fib(n - 1, memo) + fib(n - 2, memo);
    return memo[n];
}

int main() {
    int n = 40;
    std::vector<long long> memo(n + 1, -1);  // -1 means not computed yet
    for (int i = 0; i <= 10; ++i) {
        std::cout << "fib(" << i << ") = " << fib(i, memo) << std::endl;
    }
    std::cout << "fib(" << n << ") = " << fib(n, memo) << std::endl;
    return 0;
}
`),
  },
  {
    id: "cpp-brackets",
    language: "C++",
    title: "Balanced brackets",
    code: clean(String.raw`
#include <iostream>
#include <stack>
#include <string>

// Checks that every bracket has a matching partner
bool isBalanced(const std::string& text) {
    std::stack<char> open;
    for (char c : text) {
        if (c == '(' || c == '[' || c == '{') {
            open.push(c);
        } else if (c == ')' || c == ']' || c == '}') {
            if (open.empty()) return false;  // nothing to close
            char top = open.top();
            open.pop();
            if ((c == ')' && top != '(') ||
                (c == ']' && top != '[') ||
                (c == '}' && top != '{')) return false;
        }
    }
    return open.empty();
}

int main() {
    std::cout << std::boolalpha << isBalanced("{[()]}") << std::endl;
    return 0;
}
`),
  },
  {
    id: "cpp-sort",
    language: "C++",
    title: "Sort with a lambda",
    code: clean(String.raw`
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

// A player and their score
struct Player {
    std::string name;
    int score;
};

int main() {
    std::vector<Player> players = {
        {"Ana", 82}, {"Boris", 95}, {"Chen", 78}, {"Dina", 91}
    };
    // Highest score first
    auto byScore = [](const Player& a, const Player& b) {
        return a.score > b.score;
    };
    std::sort(players.begin(), players.end(), byScore);
    for (const auto& p : players) {
        std::cout << p.name << ": " << p.score << "\n";
    }
    return 0;
}
`),
  },
  {
    id: "py-words",
    language: "Python",
    title: "Word counter",
    code: clean(String.raw`
from collections import Counter
import re


# Count how often each word appears
def count_words(text):
    words = re.findall(r"[a-z']+", text.lower())
    return Counter(words)


def top_words(text, limit=3):
    counts = count_words(text)
    return counts.most_common(limit)  # sorted by frequency


if __name__ == "__main__":
    sample = "The cat and the dog and the bird"
    for word, total in top_words(sample):
        print(f"{word}: {total}")
`),
  },
  {
    id: "py-bank",
    language: "Python",
    title: "Bank account class",
    code: clean(String.raw`
# Tracks a balance and every change to it
class BankAccount:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance
        self.history = []  # list of (kind, amount)

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("Amount must be positive")
        self.balance += amount
        self.history.append(("deposit", amount))

    def withdraw(self, amount):
        if amount > self.balance:
            raise ValueError("Insufficient funds")
        self.balance -= amount
        self.history.append(("withdraw", amount))


account = BankAccount("Sam", 100)
account.deposit(50)
account.withdraw(30)
print(account.balance, account.history)
`),
  },
  {
    id: "py-search",
    language: "Python",
    title: "Binary search",
    code: clean(String.raw`
# Returns the index of target, or -1 if missing
def binary_search(items, target):
    low, high = 0, len(items) - 1
    while low <= high:
        mid = (low + high) // 2
        if items[mid] == target:
            return mid
        if items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1  # not found


numbers = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
for value in (23, 40):
    position = binary_search(numbers, value)
    print(f"{value} -> {position}")
`),
  },
  {
    id: "js-debounce",
    language: "JavaScript",
    title: "Debounce",
    code: clean(String.raw`
// Waits until typing stops before calling fn
function debounce(fn, delay = 300) {
  let timer = null;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}

const search = debounce((query) => {
  console.log("Searching for:", query);
}, 200);

// Only the last call actually runs
search("t");
search("ty");
search("typing");
`),
  },
  {
    id: "js-fetch",
    language: "JavaScript",
    title: "Fetch with retry",
    code: clean(String.raw`
// Tries the request again if it fails
async function fetchJson(url, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("HTTP " + response.status);
      }
      return await response.json();
    } catch (error) {
      console.warn("Attempt " + attempt + " failed:", error.message);
      if (attempt === retries) throw error;  // out of retries
    }
  }
}

fetchJson("https://example.com/api/items")
  .then((items) => console.log(items.length))
  .catch((error) => console.error(error));
`),
  },
  {
    id: "js-reduce",
    language: "JavaScript",
    title: "Totals with reduce",
    code: clean(String.raw`
const orders = [
  { id: 1, customer: "Mia", total: 42.5 },
  { id: 2, customer: "Leo", total: 18 },
  { id: 3, customer: "Mia", total: 63.2 },
  { id: 4, customer: "Zoe", total: 25.75 },
];

// Add up the order totals per customer
const totals = orders.reduce((acc, order) => {
  acc[order.customer] = (acc[order.customer] || 0) + order.total;
  return acc;
}, {});

// Highest spender first
const ranked = Object.entries(totals)
  .sort((a, b) => b[1] - a[1])
  .map(([name, sum]) => name + ": " + sum.toFixed(2));

console.log(ranked.join("\n"));
`),
  },
  {
    id: "cpp-list",
    language: "C++",
    title: "Linked list",
    code: clean(String.raw`
#include <iostream>

// A node in a singly linked list
struct Node {
    int value;
    Node* next;
};

// Adds a new value at the front of the list
Node* pushFront(Node* head, int value) {
    return new Node{value, head};
}

int main() {
    Node* head = nullptr;
    for (int i = 1; i <= 5; ++i) {
        head = pushFront(head, i * 10);
    }
    for (Node* p = head; p != nullptr; p = p->next) {
        std::cout << p->value << " ";
    }
    std::cout << std::endl;
    while (head != nullptr) {  // free the memory
        Node* temp = head;
        head = head->next;
        delete temp;
    }
    return 0;
}
`),
  },
  {
    id: "cpp-sieve",
    language: "C++",
    title: "Prime sieve",
    code: clean(String.raw`
#include <iostream>
#include <vector>

// Finds all primes up to limit (Sieve of Eratosthenes)
std::vector<int> sieve(int limit) {
    std::vector<bool> isPrime(limit + 1, true);
    isPrime[0] = false;
    if (limit >= 1) isPrime[1] = false;
    for (int i = 2; i * i <= limit; ++i) {
        if (!isPrime[i]) continue;
        for (int j = i * i; j <= limit; j += i) {
            isPrime[j] = false;  // mark multiples
        }
    }
    std::vector<int> primes;
    for (int i = 2; i <= limit; ++i) {
        if (isPrime[i]) primes.push_back(i);
    }
    return primes;
}

int main() {
    for (int p : sieve(50)) std::cout << p << " ";
    std::cout << std::endl;
    return 0;
}
`),
  },
  {
    id: "cpp-map",
    language: "C++",
    title: "Word frequency map",
    code: clean(String.raw`
#include <iostream>
#include <map>
#include <sstream>
#include <string>

int main() {
    std::string text = "to be or not to be";
    std::map<std::string, int> counts;
    std::istringstream stream(text);
    std::string word;

    // Count every word in the sentence
    while (stream >> word) {
        counts[word]++;
    }

    for (const auto& entry : counts) {
        std::cout << entry.first << " = " << entry.second << "\n";
    }
    return 0;
}
`),
  },
  {
    id: "py-fizz",
    language: "Python",
    title: "FizzBuzz generator",
    code: clean(String.raw`
# Yields FizzBuzz results from 1 to limit
def fizzbuzz(limit):
    for number in range(1, limit + 1):
        if number % 15 == 0:
            yield "FizzBuzz"
        elif number % 3 == 0:
            yield "Fizz"
        elif number % 5 == 0:
            yield "Buzz"
        else:
            yield str(number)


for line in fizzbuzz(15):
    print(line)

total = sum(1 for _ in fizzbuzz(100))
print("Items:", total)
`),
  },
  {
    id: "py-stack",
    language: "Python",
    title: "Stack class",
    code: clean(String.raw`
# A simple stack built on a list
class Stack:
    def __init__(self):
        self.items = []

    def push(self, item):
        self.items.append(item)

    def pop(self):
        if not self.items:
            raise IndexError("pop from empty stack")
        return self.items.pop()

    def peek(self):
        return self.items[-1] if self.items else None


stack = Stack()
for letter in "abc":
    stack.push(letter)
print(stack.pop(), stack.peek())
`),
  },
  {
    id: "py-average",
    language: "Python",
    title: "Group averages",
    code: clean(String.raw`
# Groups scores by student and prints the averages
scores = [
    ("Ana", 90), ("Ben", 72), ("Ana", 84),
    ("Cleo", 95), ("Ben", 88), ("Cleo", 79),
]

grouped = {}
for name, score in scores:
    grouped.setdefault(name, []).append(score)

averages = {
    name: sum(values) / len(values)
    for name, values in grouped.items()
}

for name, avg in sorted(averages.items()):
    print(f"{name}: {avg:.1f}")
`),
  },
  {
    id: "js-emitter",
    language: "JavaScript",
    title: "Event emitter",
    code: clean(String.raw`
// A tiny event emitter
class Emitter {
  constructor() {
    this.handlers = {};
  }

  on(event, handler) {
    if (!this.handlers[event]) {
      this.handlers[event] = [];
    }
    this.handlers[event].push(handler);
  }

  emit(event, ...args) {
    const list = this.handlers[event] || [];
    list.forEach((handler) => handler(...args));
  }
}

const bus = new Emitter();
bus.on("greet", (name) => console.log("Hello, " + name));
bus.emit("greet", "Ada");
`),
  },
  {
    id: "js-promise",
    language: "JavaScript",
    title: "Promise.all",
    code: clean(String.raw`
// Resolves after the given number of milliseconds
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function loadUser(id) {
  await wait(100);
  return { id, name: "User " + id };
}

async function main() {
  const ids = [1, 2, 3];
  const users = await Promise.all(ids.map(loadUser));
  for (const user of users) {
    console.log(user.id + ": " + user.name);
  }
}

main().catch((error) => {
  console.error("Failed:", error);
});
`),
  },
  {
    id: "js-arrays",
    language: "JavaScript",
    title: "Unique and chunk",
    code: clean(String.raw`
// Removes duplicates while keeping the first occurrence
function unique(items) {
  return [...new Set(items)];
}

// Splits an array into groups of the given size
function chunk(items, size) {
  const groups = [];
  for (let i = 0; i < items.length; i += size) {
    groups.push(items.slice(i, i + size));
  }
  return groups;
}

const data = [1, 2, 2, 3, 4, 4, 5, 6];
console.log(unique(data));
console.log(chunk(unique(data), 2));
`),
  },
];
