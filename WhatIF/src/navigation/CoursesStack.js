import { createStackNavigator } from '@react-navigation/stack';
import { CourseDetailScreen } from '../features/courses/CourseDetailScreen';
import { CoursesScreen } from '../features/courses/CoursesScreen';

const Stack = createStackNavigator();

export function CoursesStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CoursesList" component={CoursesScreen} />
      <Stack.Screen name="CourseDetail" component={CourseDetailScreen} />
    </Stack.Navigator>
  );
}
